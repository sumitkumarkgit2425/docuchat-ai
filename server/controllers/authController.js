const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { randomUUID, randomBytes, createHash } = require("crypto");
const { Resend } = require("resend");

const dbDir = path.join(__dirname, "..", "db");
const dbPath = path.join(dbDir, "users.json");
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
function loadUsers() {
  try { if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true }); if (!fs.existsSync(dbPath)) return []; return JSON.parse(fs.readFileSync(dbPath, "utf8") || "[]"); }
  catch (error) { console.error("Unable to read users database:", error.message); throw new Error("User storage is temporarily unavailable."); }
}
function saveUsers(users) { if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true }); fs.writeFileSync(dbPath, JSON.stringify(users, null, 2)); }
function signToken(user) { return jwt.sign({ userId: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "24h" }); }
function publicUser(user) { return { id: user.id, name: user.name || "", email: user.email }; }
const resetAttempts = new Map();
const GENERIC_RESET_MESSAGE = "If an account exists for this email, a password reset link has been sent.";
const RESET_WINDOW_MS = 15 * 60 * 1000;

function hashResetToken(token) { return createHash("sha256").update(token).digest("hex"); }
function getResetOrigin() {
  const origin = process.env.FRONTEND_URL;
  if (!origin) throw new Error("Password reset email is not configured.");
  try { return new URL(origin).origin; } catch { throw new Error("Password reset email is not configured."); }
}
function checkResetRateLimit(key) {
  const now = Date.now();
  const current = (resetAttempts.get(key) || []).filter((time) => now - time < RESET_WINDOW_MS);
  if (current.length >= 3) return false;
  current.push(now); resetAttempts.set(key, current); return true;
}
async function sendResetEmail(email, rawToken) {
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) throw new Error("Password reset email is not configured.");
  const resetUrl = new URL("/reset-password", getResetOrigin());
  resetUrl.searchParams.set("token", rawToken);
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: process.env.EMAIL_FROM,
    to: [email],
    subject: "Reset your DocuChat AI password",
    html: `<p>We received a request to reset your DocuChat AI password.</p><p><a href="${resetUrl.toString()}" style="display:inline-block;padding:12px 18px;background:#7c3aed;color:#fff;border-radius:10px;text-decoration:none">Reset Password</a></p><p>This link expires in 15 minutes. If you did not request this, you can safely ignore this email.</p>`,
  });
  if (error) throw new Error("Unable to send password reset email.");
}

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || !name.trim() || !email.trim() || !password.trim()) return res.status(400).json({ success: false, message: "Name, email and password are required." });
    if (!isValidEmail(email)) return res.status(400).json({ success: false, message: "Please enter a valid email address." });
    if (name.trim().length < 2 || name.trim().length > 80) return res.status(400).json({ success: false, message: "Please enter a name between 2 and 80 characters." });
    if (password.length < 8) return res.status(400).json({ success: false, message: "Password must be at least 8 characters." });
    const normalizedEmail = email.toLowerCase().trim(); const users = loadUsers();
    if (users.some((user) => user.email === normalizedEmail)) return res.status(409).json({ success: false, message: "An account with this email already exists. Please log in." });
    const user = { id: randomUUID(), name: name.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 12), createdAt: new Date().toISOString() };
    users.push(user); saveUsers(users);
    res.status(201).json({ success: true, message: "Account created successfully.", token: signToken(user), user: publicUser(user) });
  } catch (error) { next(error); }
};
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password || !email.trim() || !password.trim()) return res.status(400).json({ success: false, message: "Email and password are required." });
    if (!isValidEmail(email)) return res.status(400).json({ success: false, message: "Please enter a valid email address." });
    const user = loadUsers().find((candidate) => candidate.email === email.toLowerCase().trim());
    if (!user) return res.status(401).json({ success: false, message: "Account not found. Please sign up first." });
    if (!(await bcrypt.compare(password, user.password))) return res.status(401).json({ success: false, message: "Incorrect email or password." });
    res.json({ success: true, message: "Logged in successfully.", token: signToken(user), user: publicUser(user) });
  } catch (error) { next(error); }
};
exports.forgotPassword = async (req, res, next) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (!isValidEmail(email)) return res.status(400).json({ success: false, message: "Please enter a valid email address." });
    const rateKey = `${req.ip}:${email}`;
    if (!checkResetRateLimit(rateKey)) return res.status(429).json({ success: false, message: "Please wait a few minutes before requesting another reset link." });
    const users = loadUsers();
    const user = users.find((candidate) => candidate.email === email);
    if (!user) return res.json({ success: true, message: GENERIC_RESET_MESSAGE });

    const rawToken = randomBytes(32).toString("hex");
    user.resetPasswordToken = hashResetToken(rawToken);
    user.resetPasswordExpires = new Date(Date.now() + RESET_WINDOW_MS).toISOString();
    saveUsers(users);
    try {
      await sendResetEmail(user.email, rawToken);
    } catch (error) {
      delete user.resetPasswordToken; delete user.resetPasswordExpires; saveUsers(users);
      error.status = 503;
      throw error;
    }
    return res.json({ success: true, message: GENERIC_RESET_MESSAGE });
  } catch (error) { next(error); }
};
exports.resetPassword = async (req, res, next) => {
  try {
    const token = typeof req.body.token === "string" ? req.body.token : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (!token || token.length !== 64) return res.status(400).json({ success: false, message: "This password reset link is invalid or has expired." });
    if (!password || password.trim().length < 8) return res.status(400).json({ success: false, message: "Password must be at least 8 characters." });
    const users = loadUsers();
    const hashedToken = hashResetToken(token);
    const user = users.find((candidate) => candidate.resetPasswordToken === hashedToken && Date.parse(candidate.resetPasswordExpires) > Date.now());
    if (!user) return res.status(400).json({ success: false, message: "This password reset link is invalid or has expired." });
    user.password = await bcrypt.hash(password, 12);
    delete user.resetPasswordToken; delete user.resetPasswordExpires;
    saveUsers(users);
    return res.json({ success: true, message: "Password reset successful. Please log in with your new password." });
  } catch (error) { next(error); }
};
exports.me = (req, res, next) => { try { const user = loadUsers().find((candidate) => candidate.id === req.user.userId); if (!user) return res.status(401).json({ success: false, message: "Account not found." }); res.json({ success: true, user: publicUser(user) }); } catch (error) { next(error); } };
