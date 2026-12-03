export default function BrandLogo({ compact = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 via-violet-500 to-pink-500 text-white shadow-lg shadow-violet-200">
        <svg viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth="2">
          <path d="M7 3.5h7l3 3V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" />
          <path d="M14 3.5V7h3M9 12h6M9 16h4" />
        </svg>
      </div>
      {!compact && <span className="text-base font-bold tracking-tight text-slate-900">DocuChat AI</span>}
    </div>
  );
}
