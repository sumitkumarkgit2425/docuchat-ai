import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function AccountMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const [open, setOpen] = useState(false);
  const displayName = user?.name?.trim() || user?.email?.split("@")[0] || "Account";

  useEffect(() => {
    const closeOnOutsideClick = (event) => { if (menuRef.current && !menuRef.current.contains(event.target)) setOpen(false); };
    const closeOnEscape = (event) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => { document.removeEventListener("mousedown", closeOnOutsideClick); document.removeEventListener("keydown", closeOnEscape); };
  }, []);

  const handleLogout = () => { setOpen(false); logout(); navigate("/login", { replace: true }); };

  return <div ref={menuRef} className="relative"><button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-haspopup="menu" className="flex items-center gap-2 rounded-full border border-white bg-white/75 px-3 py-1.5 text-left text-xs font-semibold text-slate-600 shadow-sm backdrop-blur transition hover:border-violet-200 hover:bg-white focus:outline-none focus:ring-4 focus:ring-violet-100"><span className="grid size-6 place-items-center rounded-full bg-gradient-to-br from-blue-500 to-violet-500 text-[10px] font-bold text-white">{displayName.slice(0, 1).toUpperCase()}</span><span className="hidden max-w-28 truncate sm:block">Private workspace</span><span aria-hidden="true" className={`transition ${open ? "rotate-180" : ""}`}>⌄</span></button>{open && <div role="menu" className="absolute right-0 z-30 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-100 bg-white/95 p-2 shadow-xl shadow-slate-200/70 backdrop-blur-xl"><div className="border-b border-slate-100 px-3 py-2.5"><p className="truncate text-sm font-bold text-slate-800">{displayName}</p><p className="mt-0.5 truncate text-xs text-slate-400">{user?.email}</p></div><button type="button" role="menuitem" onClick={() => { setOpen(false); navigate("/chat"); }} className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-violet-50 hover:text-violet-700"><span aria-hidden="true">▣</span> My Documents</button><button type="button" role="menuitem" onClick={handleLogout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50"><span aria-hidden="true">↪</span> Log out</button></div>}</div>;
}
