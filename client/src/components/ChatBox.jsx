import { useEffect, useRef, useState } from "react";
import api from "../api/api";
import toast from "react-hot-toast";
import ChatBubble from "./ChatBubble";
import ChatInput from "./ChatInput";
import TypingIndicator from "./TypingIndicator";

export default function ChatBox({ documentId }) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, loading]);

  const sendQuestion = async () => {
    const userQuestion = question.trim();
    if (!userQuestion || loading) return;
    if (!documentId) { toast.error("Upload or select a PDF before chatting."); return; }
    setMessages((current) => [...current, { id: crypto.randomUUID(), role: "user", text: userQuestion }]);
    setQuestion("");
    setLoading(true);
    try {
      const response = await api.post("/chat", { question: userQuestion, documentId });
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: "assistant", text: response.data.answer || "I couldn't generate an answer from the uploaded PDF." }]);
    } catch (error) {
      toast.error(error.response?.data?.message || "I couldn't reach the chat service.");
    } finally { setLoading(false); }
  };

  return <div className="flex min-h-0 flex-1 flex-col"><div className="flex-1 overflow-y-auto px-4 py-6 sm:px-7"><div className="mx-auto max-w-4xl space-y-5">{messages.length === 0 && <div className="py-14 text-center"><div className="mx-auto grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-blue-100 via-violet-100 to-pink-100 text-2xl">✦</div><h2 className="mt-5 text-xl font-bold text-slate-800">What would you like to know?</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">Ask a question and I&apos;ll find the answer from the document you just uploaded.</p><div className="mt-6 flex flex-wrap justify-center gap-2">{["Summarize this document", "What are the key points?", "Explain the main concepts"].map((suggestion) => <button type="button" key={suggestion} onClick={() => setQuestion(suggestion)} className="rounded-full border border-violet-100 bg-white px-3 py-2 text-xs font-medium text-slate-500 shadow-sm transition hover:border-violet-300 hover:text-violet-600">{suggestion}</button>)}</div></div>}{messages.map((message) => <ChatBubble key={message.id} message={message} />)}{loading && <TypingIndicator />}<div ref={endRef} /></div></div><ChatInput value={question} onChange={setQuestion} onSend={sendQuestion} loading={loading} /></div>;
}
