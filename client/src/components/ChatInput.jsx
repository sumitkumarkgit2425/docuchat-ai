import { useEffect, useRef } from "react";
import Button from "./Button";

export default function ChatInput({ value, onChange, onSend, loading }) {
  const inputRef = useRef(null);
  useEffect(() => { inputRef.current?.focus(); }, []);
  const submit = () => { if (value.trim() && !loading) onSend(); };
  return <div className="border-t border-slate-200/70 bg-white/75 px-4 pb-5 pt-3 backdrop-blur-xl sm:px-7"><div className="mx-auto flex max-w-4xl items-end gap-3 rounded-2xl border border-slate-200 bg-white p-2 pl-4 shadow-lg shadow-slate-200/50 focus-within:border-violet-300 focus-within:ring-4 focus-within:ring-violet-100/70"><textarea ref={inputRef} rows="1" value={value} onChange={(event) => onChange(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); submit(); } }} placeholder="Ask anything about your PDF…" className="max-h-32 min-h-11 flex-1 resize-none bg-transparent py-2 text-sm text-slate-700 outline-none placeholder:text-slate-400" /><Button onClick={submit} disabled={!value.trim() || loading} className="rounded-xl px-4 py-3">{loading ? <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <>Send <span className="hidden sm:inline">↑</span></>}</Button></div><p className="mt-2 text-center text-[11px] text-slate-400">Verify important information in your source document.</p></div>;
}
