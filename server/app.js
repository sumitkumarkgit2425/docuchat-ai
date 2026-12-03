require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

const uploadRoute = require("./routes/uploadRoute");
const chatRoute = require("./routes/chatRoute");
const authRoute = require("./routes/authRoute");
const documentRoute = require("./routes/documentRoute");

const authMiddleware = require("./middlewares/authMiddleware");
const { notFound, errorHandler } = require("./middlewares/errorMiddleware");

// ===============================
// Environment validation
// ===============================

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET must be configured before starting the server.");
}

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// ===============================
// CORS
// ===============================

const configuredOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = [
  ...new Set([
    ...configuredOrigins,
    "https://ai-pdf-chatbot-xi.vercel.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
  ]),
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests without an Origin header
      // such as Postman/server-to-server requests.
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.log("Blocked CORS origin:", origin);
      return callback(new Error("Origin not allowed by CORS"));
    },

    methods: ["GET", "POST", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization"],

    credentials: false,
  })
);

// ===============================
// Body parsers
// ===============================

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// ===============================
// Routes
// ===============================

app.use("/api/auth", authRoute);

app.use(
  "/api/chat",
  authMiddleware,
  chatRoute
);

app.use(
  "/api/upload",
  authMiddleware,
  uploadRoute
);

app.use(
  "/api/documents",
  authMiddleware,
  documentRoute
);

// ===============================
// Health check
// ===============================

app.get("/", (req, res) => {
  res.status(200).send("DocuChat AI Backend Running");
});

// ===============================
// Error handling
// ===============================

app.use(notFound);
app.use(errorHandler);

// ===============================
// Start server
// ===============================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});