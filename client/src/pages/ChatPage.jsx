import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import BrandLogo from "../components/BrandLogo";
import ChatBox from "../components/ChatBox";
import Sidebar from "../components/Sidebar";
import AccountMenu from "../components/AccountMenu";

export default function ChatPage() {
  const { state } = useLocation();
  const storedDocument = sessionStorage.getItem("activeDocument");
  let stored = null;
  try { stored = storedDocument ? JSON.parse(storedDocument) : null; } catch { sessionStorage.removeItem("activeDocument"); }
  const document = state?.document || stored;
  const pdfName = document?.name || "Uploaded document";
  const [chatKey, setChatKey] = useState(0);
  const newChat = () => setChatKey((current) => current + 1);

  // Keep browser refreshes and same-route document switches in sync. The
  // active ID is persisted only after a document is selected or uploaded.
  useEffect(() => {
    if (state?.document?.id) sessionStorage.setItem("activeDocument", JSON.stringify(state.document));
  }, [state?.document]);

  return <main className="flex h-dvh overflow-hidden bg-[#fafaff]"><Sidebar pdfName={pdfName} onNewChat={newChat} /><section className="flex min-w-0 flex-1 flex-col"><header className="flex items-center justify-between border-b border-slate-200/70 bg-white/75 px-4 py-3 backdrop-blur-xl sm:px-7"><div className="flex items-center gap-3 lg:hidden"><BrandLogo compact /></div><div className="hidden min-w-0 lg:block"><p className="text-sm font-bold text-slate-800">PDF Chat</p><p className="mt-0.5 max-w-80 truncate text-xs text-slate-400">{pdfName}</p></div><div className="flex items-center gap-3"><div className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-600 sm:flex"><span className="size-1.5 rounded-full bg-emerald-500" /> Ready to answer</div><AccountMenu /></div></header><ChatBox key={`${chatKey}-${document?.id || "none"}`} documentId={document?.id} /></section></main>;
}
