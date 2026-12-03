import { motion } from "framer-motion";
import toast from "react-hot-toast";

function MarkdownText({ text }) {
  const parts = text.split(/(```[\s\S]*?```)/g);
  return parts.map((part, index) => {
    if (part.startsWith("```")) return <pre key={index} className="my-3 overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs leading-6 text-slate-100"><code>{part.replace(/^```\w*\n?|```$/g, "")}</code></pre>;
    const lines = part.split("\n");
    return <div key={index} className="space-y-2">{lines.map((line, lineIndex) => <p key={lineIndex}>{line.split(/(\*\*.*?\*\*|`.*?`)/g).map((token, tokenIndex) => token.startsWith("**") ? <strong key={tokenIndex}>{token.slice(2, -2)}</strong> : token.startsWith("`") ? <code key={tokenIndex} className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-[0.82em]">{token.slice(1, -1)}</code> : token)}</p>)}</div>;
  });
}

export default function ChatBubble({ message }) {
  const isUser = message.role === "user";
  const copy = async () => { await navigator.clipboard.writeText(message.text); toast.success("Answer copied"); };
  return <motion.article initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }} className={`group flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
    {!isUser && <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-500 text-xs font-bold text-white shadow-md shadow-violet-100">Thinking</div>}
    <div className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-7 shadow-sm sm:max-w-[75%] ${isUser ? "rounded-br-md bg-gradient-to-br from-blue-600 via-violet-600 to-pink-500 text-white shadow-violet-200" : "rounded-bl-md border border-white bg-white/80 text-slate-700 backdrop-blur"}`}>
      {isUser ? <p>{message.text}</p> : <MarkdownText text={message.text} />}
      {!isUser && <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3"><span className="text-[11px] font-semibold text-violet-500">✦ Sources: uploaded PDF</span><button type="button" onClick={copy} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 opacity-0 transition group-hover:opacity-100 hover:text-violet-600">⧉ Copy response</button></div>}
    </div>
  </motion.article>;
}
