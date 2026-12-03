import { motion } from "framer-motion";

export default function TypingIndicator() {
  return <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-end gap-3"><div className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-500 text-[10px] font-bold text-white">PDF</div><div className="flex gap-1 rounded-2xl rounded-bl-md border border-white bg-white/80 px-4 py-3 shadow-sm"><i className="size-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.3s]" /><i className="size-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.15s]" /><i className="size-1.5 animate-bounce rounded-full bg-violet-400" /></div></motion.div>;
}
