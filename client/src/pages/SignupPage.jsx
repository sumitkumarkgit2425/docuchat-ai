import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useAuth } from "../hooks/useAuth";
import BrandLogo from "../components/BrandLogo";
import Button from "../components/Button";

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const clearErrors = () => setFieldErrors({});

  const handleSubmit = async (event) => {
    event.preventDefault();
    clearErrors();

    const errors = {};
    if (!name.trim()) {
      errors.name = "Name is required";
    } else if (name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters";
    }
    if (!email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Please enter a valid email address";
    }
    if (!password) {
      errors.password = "Password is required";
    } else if (password.length < 8) {
      errors.password = "Password must be at least 8 characters";
    }
    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your password";
    } else if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      await signup(name, email, password);
      toast.success("Successfully registered account!");
      navigate("/workspace", { replace: true });
    } catch (error) {
      const message = error.response?.data?.message || "";

      if (message === "An account with this email already exists. Please log in.") {
        setFieldErrors({ email: "An account with this email already exists. Please log in." });
      } else if (message === "Please enter a valid email address") {
        setFieldErrors({ email: "Please enter a valid email address" });
      } else if (!error.response) {
        toast.error("Something went wrong. Please check your connection and try again.");
      } else {
        toast.error(message || "Registration failed. Try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#fbfbff] px-5 py-12 text-slate-800">
      <div className="pointer-events-none absolute -left-24 top-24 size-80 rounded-full bg-blue-200/55 blur-3xl" />
      <div className="pointer-events-none absolute right-[-6rem] top-[-5rem] size-96 rounded-full bg-pink-200/55 blur-3xl" />
      <div className="pointer-events-none absolute bottom-[-8rem] left-1/2 size-96 -translate-x-1/2 rounded-full bg-orange-100/70 blur-3xl" />

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md overflow-hidden rounded-[28px] border border-white/80 bg-white/75 p-8 shadow-2xl shadow-violet-100/70 backdrop-blur-xl sm:p-10"
      >
        <div className="pointer-events-none absolute -right-20 -top-20 size-48 rounded-full bg-pink-200/50 blur-3xl" />

        <div className="flex flex-col items-center">
          <BrandLogo />
          <h2 className="mt-6 text-2xl font-black tracking-tight text-slate-900">Create Account</h2>
          <p className="mt-1.5 text-center text-sm text-slate-500">Sign up to start chatting with your PDFs</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-xs font-semibold uppercase tracking-wider text-slate-500">Name</label>
              <input id="name" type="text" required autoComplete="name" value={name} onChange={(e) => { setName(e.target.value); if (fieldErrors.name) clearErrors(); }} placeholder="Your name" className={`mt-2 w-full rounded-2xl border bg-white/90 px-4 py-3 text-sm text-slate-800 shadow-sm outline-none transition focus:ring-4 ${fieldErrors.name ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-slate-200 focus:border-violet-400 focus:ring-violet-100"}`} />
              {fieldErrors.name && <p className="mt-1.5 text-xs text-red-500">{fieldErrors.name}</p>}
            </div>
            <div>
              <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-slate-500">Email Address</label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => { setEmail(e.target.value); if (fieldErrors.email) clearErrors(); }}
                placeholder="you@example.com"
                className={`mt-2 w-full rounded-2xl border bg-white/90 px-4 py-3 text-sm text-slate-800 shadow-sm outline-none transition focus:ring-4 ${fieldErrors.email ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-slate-200 focus:border-violet-400 focus:ring-violet-100"}`}
              />
              {fieldErrors.email && (
                <p className="mt-1.5 text-xs text-red-500">
                  {fieldErrors.email === "An account with this email already exists. Please log in." ? (
                    <>An account with this email already exists. Please <Link to="/login" className="font-semibold text-violet-600 hover:text-violet-700">log in</Link>.</>
                  ) : (
                    fieldErrors.email
                  )}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-slate-500">Password</label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => { setPassword(e.target.value); if (fieldErrors.password) clearErrors(); }}
                placeholder="Min 8 characters"
                className={`mt-2 w-full rounded-2xl border bg-white/90 px-4 py-3 text-sm text-slate-800 shadow-sm outline-none transition focus:ring-4 ${fieldErrors.password ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-slate-200 focus:border-violet-400 focus:ring-violet-100"}`}
              />
              {fieldErrors.password && (
                <p className="mt-1.5 text-xs text-red-500">{fieldErrors.password}</p>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-xs font-semibold uppercase tracking-wider text-slate-500">Confirm Password</label>
              <input
                id="confirmPassword"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); if (fieldErrors.confirmPassword) clearErrors(); }}
                placeholder="••••••••"
                className={`mt-2 w-full rounded-2xl border bg-white/90 px-4 py-3 text-sm text-slate-800 shadow-sm outline-none transition focus:ring-4 ${fieldErrors.confirmPassword ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-slate-200 focus:border-violet-400 focus:ring-violet-100"}`}
              />
              {fieldErrors.confirmPassword && (
                <p className="mt-1.5 text-xs text-red-500">{fieldErrors.confirmPassword}</p>
              )}
            </div>
          </div>

          <Button type="submit" disabled={submitting} className="w-full py-3.5 mt-2">
            {submitting ? (
              <>
                <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Creating account…
              </>
            ) : (
              "Sign up"
            )}
          </Button>

          <p className="text-center text-xs text-slate-500 mt-6">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-violet-600 hover:text-violet-700 transition">
              Sign in
            </Link>
          </p>
        </form>
      </motion.section>
    </main>
  );
}
