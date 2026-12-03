
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useAuth } from "../hooks/useAuth";
import BrandLogo from "../components/BrandLogo";
import Button from "../components/Button";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const clearErrors = () => setFieldErrors({});

  const handleSubmit = async (event) => {
    event.preventDefault();
    clearErrors();

    const errors = {};
    if (!email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Please enter a valid email address";
    }
    if (!password) {
      errors.password = "Password is required";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      await login(email, password);
      toast.success("Successfully logged in!");
      navigate("/workspace", { replace: true });
    } catch (error) {
      const message = error.response?.data?.message || "";

      if (message === "Account not found. Please sign up first.") {
        setFieldErrors({ email: "Account not found. Please sign up first." });
      } else if (message === "Incorrect email or password.") {
        setFieldErrors({ password: "Incorrect email or password." });
      } else if (message === "Please enter a valid email address") {
        setFieldErrors({ email: "Please enter a valid email address" });
      } else if (!error.response) {
        toast.error("Something went wrong. Please check your connection and try again.");
      } else {
        toast.error(message || "Invalid email or password.");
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
          <h2 className="mt-6 text-2xl font-black tracking-tight text-slate-900">Welcome Back</h2>
          <p className="mt-1.5 text-center text-sm text-slate-500">Sign in to access your PDF workspace</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="space-y-4">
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
                  {fieldErrors.email === "Account not found. Please sign up first." ? (
                    <>Account not found. Please <Link to="/signup" className="font-semibold text-violet-600 hover:text-violet-700">sign up</Link> first.</>
                  ) : (
                    fieldErrors.email
                  )}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-slate-500">Password</label>
                <Link to="/forgot-password" className="text-xs font-medium text-violet-600 hover:text-violet-700">
                  Forgot password?
                </Link>
              </div>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => { setPassword(e.target.value); if (fieldErrors.password) clearErrors(); }}
                placeholder="••••••••"
                className={`mt-2 w-full rounded-2xl border bg-white/90 px-4 py-3 text-sm text-slate-800 shadow-sm outline-none transition focus:ring-4 ${fieldErrors.password ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-slate-200 focus:border-violet-400 focus:ring-violet-100"}`}
              />
              {fieldErrors.password && (
                <p className="mt-1.5 text-xs text-red-500">{fieldErrors.password}</p>
              )}
            </div>
          </div>

          <Button type="submit" disabled={submitting} className="w-full py-3.5 mt-2">
            {submitting ? (
              <>
                <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Signing in…
              </>
            ) : (
              "Sign in"
            )}
          </Button>

          <p className="text-center text-xs text-slate-500 mt-6">
            Don&apos;t have an account?{" "}
            <Link to="/signup" className="font-semibold text-violet-600 hover:text-violet-700 transition">
              Create an account
            </Link>
          </p>
        </form>
      </motion.section>
    </main>
  );
}
