import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/api";
import BrandLogo from "../components/BrandLogo";
import Button from "../components/Button";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault(); setError(""); setSuccess("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError("Please enter a valid email address."); return; }
    setSubmitting(true);
    try { const response = await api.post("/auth/forgot-password", { email }); setSuccess(response.data.message); }
    catch (requestError) { setError(requestError.response?.data?.message || "We couldn't send a reset link right now. Please try again."); }
    finally { setSubmitting(false); }
  };

  return <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#fbfbff] px-5 py-12 text-slate-800"><div className="pointer-events-none absolute -left-24 top-24 size-80 rounded-full bg-blue-200/55 blur-3xl" /><div className="pointer-events-none absolute right-[-6rem] top-[-5rem] size-96 rounded-full bg-pink-200/55 blur-3xl" /><motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-md overflow-hidden rounded-[28px] border border-white/80 bg-white/75 p-8 shadow-2xl shadow-violet-100/70 backdrop-blur-xl sm:p-10"><div className="flex flex-col items-center"><BrandLogo /><h1 className="mt-6 text-2xl font-black tracking-tight text-slate-900">Forgot your password?</h1><p className="mt-1.5 text-center text-sm leading-6 text-slate-500">Enter your registered email address and we&apos;ll send you a password reset link.</p></div>{success ? <div className="mt-8 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-center text-sm leading-6 text-emerald-700"><p>{success}</p><Link to="/login" className="mt-4 inline-block font-bold text-violet-600 hover:text-violet-700">Back to Login</Link></div> : <form onSubmit={submit} className="mt-8 space-y-5"><div><label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-slate-500">Email Address</label><input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className={`mt-2 w-full rounded-2xl border bg-white/90 px-4 py-3 text-sm text-slate-800 shadow-sm outline-none transition focus:ring-4 ${error ? "border-red-300 focus:ring-red-100" : "border-slate-200 focus:border-violet-400 focus:ring-violet-100"}`} />{error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}</div><Button type="submit" disabled={submitting} className="w-full py-3.5">{submitting ? <><span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Sending link…</> : "Send Reset Link"}</Button><p className="text-center text-xs text-slate-500"><Link to="/login" className="font-semibold text-violet-600 hover:text-violet-700">Back to Login</Link></p></form>}</motion.section></main>;
}
