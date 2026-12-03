import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/api";
import Button from "./Button";

const formatSize = (bytes) => `${(bytes / 1024 / 1024).toFixed(bytes > 1024 * 1024 ? 1 : 2)} MB`;

export default function UploadBox() {
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);

  const selectFile = (candidate) => {
    if (!candidate) return;
    if (candidate.type !== "application/pdf" && !candidate.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Please choose a PDF file.");
      return;
    }
    if (candidate.size === 0) { toast.error("This PDF is empty."); return; }
    if (candidate.size > 10 * 1024 * 1024) { toast.error("PDF files must be 10 MB or smaller."); return; }
    setFile(candidate);
    setProgress(0);
  };

  const uploadPDF = async () => {
    if (!file) return toast.error("Please select a PDF to continue.");
    const formData = new FormData();
    formData.append("pdf", file);

    try {
      setLoading(true);
      setProgress(8);
      const response = await api.post("/upload", formData, {
        onUploadProgress: ({ loaded, total }) => {
          if (total) setProgress(Math.min(92, Math.max(8, Math.round((loaded / total) * 92))));
        },
      });
      setProgress(100);
      sessionStorage.setItem("activeDocument", JSON.stringify(response.data.document));
      toast.success(response.data.message);
      navigate("/chat", { state: { document: response.data.document } });
    } catch (error) {
      setProgress(0);
      toast.error(error.response?.data?.message || "Upload failed. Please check that the API is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }} className="relative overflow-hidden rounded-[28px] border border-white/80 bg-white/75 p-5 shadow-2xl shadow-violet-100/70 backdrop-blur-xl sm:p-7">
      <div className="pointer-events-none absolute -right-20 -top-20 size-48 rounded-full bg-pink-200/50 blur-3xl" />
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => event.key === "Enter" && inputRef.current?.click()}
        onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => { event.preventDefault(); setIsDragging(false); selectFile(event.dataTransfer.files[0]); }}
        className={`group relative grid min-h-72 cursor-pointer place-items-center rounded-3xl border-2 border-dashed p-8 text-center transition-all ${isDragging ? "border-violet-500 bg-violet-50" : "border-violet-200/90 bg-gradient-to-br from-blue-50/70 via-white to-pink-50/70 hover:border-violet-400 hover:bg-violet-50/70"}`}
      >
        <input ref={inputRef} className="hidden" type="file" accept="application/pdf,.pdf" onChange={(event) => selectFile(event.target.files[0])} />
        <div className="relative z-10">
          <motion.div animate={{ y: isDragging ? -5 : [0, -4, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="mx-auto mb-5 grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 via-violet-500 to-pink-500 text-white shadow-xl shadow-violet-200">
            <svg viewBox="0 0 24 24" fill="none" className="size-8" stroke="currentColor" strokeWidth="1.8"><path d="M12 16V4m0 0 4 4m-4-4L8 8M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" /></svg>
          </motion.div>
          <h2 className="text-xl font-bold text-slate-800">Drop your PDF here</h2>
          <p className="mt-2 text-sm text-slate-500">or <span className="font-semibold text-violet-600">browse from your device</span></p>
          <p className="mt-4 text-xs text-slate-400">PDF files up to your server&apos;s configured limit</p>
        </div>
      </div>

      {file && <div className="mt-5 rounded-2xl border border-violet-100 bg-white/85 p-4 shadow-sm"><div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-xl bg-pink-50 text-pink-500">PDF</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-700">{file.name}</p><p className="mt-0.5 text-xs text-slate-400">{formatSize(file.size)} · Ready to index</p></div><button type="button" onClick={() => setFile(null)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Remove file">×</button></div></div>}

      {loading && <div className="mt-5"><div className="mb-2 flex justify-between text-xs font-medium text-violet-600"><span>{progress < 92 ? "Uploading your document" : "Extracting and indexing your PDF"}</span><span>{progress}%</span></div><div className="h-2 overflow-hidden rounded-full bg-violet-100"><motion.div className="h-full rounded-full bg-gradient-to-r from-blue-500 via-violet-500 to-pink-500" animate={{ width: `${progress}%` }} /></div></div>}

      <Button onClick={uploadPDF} disabled={!file || loading} className="mt-6 w-full py-3.5">
        {loading ? <><span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Preparing your knowledge base…</> : <>Upload & start chatting <span aria-hidden="true">→</span></>}
      </Button>
    </motion.section>
  );
}
