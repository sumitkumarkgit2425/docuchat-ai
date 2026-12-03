import { motion } from "framer-motion";
import BrandLogo from "../components/BrandLogo";
import UploadBox from "../components/UploadBox";
import AccountMenu from "../components/AccountMenu";

export default function UploadPage() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#fbfbff] px-5 py-6 text-slate-800 sm:px-8">
      <div className="pointer-events-none absolute -left-24 top-24 size-80 rounded-full bg-blue-200/55 blur-3xl" />
      <div className="pointer-events-none absolute right-[-6rem] top-[-5rem] size-96 rounded-full bg-pink-200/55 blur-3xl" />
      <div className="pointer-events-none absolute bottom-[-8rem] left-1/2 size-96 -translate-x-1/2 rounded-full bg-orange-100/70 blur-3xl" />
      <nav className="relative mx-auto flex max-w-6xl items-center justify-between"><BrandLogo /><AccountMenu /></nav>
      <section className="relative mx-auto grid max-w-6xl items-center gap-14 pb-12 pt-16 lg:grid-cols-[1.05fr_.95fr] lg:py-24">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-100 bg-white/70 px-3 py-1.5 text-xs font-bold text-violet-600 shadow-sm backdrop-blur"><span className="size-1.5 rounded-full bg-pink-500" /> YOUR DOCUMENTS, NOW CONVERSATIONAL</div>
          <h1 className="max-w-xl text-5xl font-black leading-[1.03] tracking-[-0.055em] text-slate-900 sm:text-6xl">Chat with <span className="bg-gradient-to-r from-blue-600 via-violet-600 to-pink-500 bg-clip-text text-transparent">any PDF.</span></h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-slate-500 sm:text-lg">Turn dense documents into clear answers. Upload a PDF, ask naturally, and discover exactly what matters.</p>
          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-slate-600"><span>Grounded in your PDF</span><span>Fast, private workflow</span><span>Clear citations</span></div>
        </motion.div>
        <UploadBox />
      </section>
      <footer className="relative mx-auto max-w-6xl border-t border-white/70 pt-5 text-center text-xs text-slate-400">Built for calm, focused document conversations.</footer>
    </main>
  );
}
