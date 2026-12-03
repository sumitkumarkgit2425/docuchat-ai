import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import BrandLogo from "./BrandLogo";
import Button from "./Button";
import { useAuth } from "../hooks/useAuth";
import api from "../api/api";

const Icon = ({ children }) => <span className="grid size-5 place-items-center text-base">{children}</span>;

export default function Sidebar({ pdfName, onNewChat }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    api.get("/documents").then((response) => setDocuments(response.data.documents || [])).catch(() => setDocuments([]));
  }, []);

  const selectDocument = (document) => {
    sessionStorage.setItem("activeDocument", JSON.stringify(document));
    navigate("/chat", { state: { document } });
  };
  const removeDocument = async (event, document) => {
    event.stopPropagation();
    if (!window.confirm(`Delete ${document.name}? This cannot be undone.`)) return;
    try {
      await api.delete(`/documents/${document.id}`);
      setDocuments((current) => current.filter((item) => item.id !== document.id));
      if (document.name === pdfName) {
        sessionStorage.removeItem("activeDocument");
        navigate("/", { replace: true });
      }
    } catch {
      // The server response intentionally remains user-safe; leave the list unchanged on failure.
    }
  };
  return (
    <motion.aside animate={{ width: collapsed ? 80 : 288 }} className="hidden shrink-0 flex-col border-r border-slate-200/70 bg-white/75 p-4 backdrop-blur-xl lg:flex">
      <div className="flex items-center justify-between"><BrandLogo compact={collapsed} /><button type="button" onClick={() => setCollapsed((value) => !value)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-violet-600" aria-label="Toggle sidebar">{collapsed ? "›" : "‹"}</button></div>
      <div className="mt-8 space-y-2">
        <Button variant="primary" className="w-full" onClick={onNewChat}><Icon>＋</Icon>{!collapsed && " New chat"}</Button>
        <Button variant="secondary" className="w-full" onClick={() => navigate("/")}><Icon>↥</Icon>{!collapsed && " Upload another PDF"}</Button>
      </div>
      <div className="mt-8"><p className={`px-2 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400 ${collapsed ? "sr-only" : ""}`}>Your documents</p>{documents.length ? documents.map((document) => <div key={document.id} className="mt-3 flex items-center rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50 to-pink-50/60 p-3"><button type="button" onClick={() => selectDocument(document)} className="flex min-w-0 flex-1 items-center gap-3 text-left"><div className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-xs font-bold text-violet-600 shadow-sm">PDF</div>{!collapsed && <div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-700">{document.name}</p><p className="mt-0.5 text-xs text-slate-400">{document.name === pdfName ? "Active knowledge base" : "Select document"}</p></div>}</button>{!collapsed && <button type="button" onClick={(event) => removeDocument(event, document)} className="ml-2 rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-white hover:text-red-500" aria-label={`Delete ${document.name}`}>×</button>}</div>) : !collapsed && <p className="mt-3 px-2 text-xs text-slate-400">No documents yet.</p>}</div>
      {!collapsed && <div className="mt-8"><p className="px-2 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">Recent chats</p><button type="button" onClick={onNewChat} className="mt-3 w-full truncate rounded-xl px-3 py-2 text-left text-sm text-slate-500 hover:bg-slate-100">New document conversation</button></div>}
      <div className="mt-auto border-t border-slate-100 pt-4"><button type="button" onClick={() => { logout(); navigate("/login", { replace: true }); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"><Icon>↪</Icon>{!collapsed && " Log out"}</button></div>
    </motion.aside>
  );
}
