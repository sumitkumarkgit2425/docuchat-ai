import { motion } from "framer-motion";

const styles = {
  primary: "bg-gradient-to-r from-blue-600 via-violet-600 to-pink-500 text-white shadow-lg shadow-violet-200 hover:shadow-xl hover:shadow-violet-300",
  secondary: "border border-slate-200 bg-white/80 text-slate-700 shadow-sm hover:border-violet-200 hover:bg-violet-50",
  ghost: "text-slate-500 hover:bg-slate-100 hover:text-slate-900",
};

export default function Button({ children, className = "", variant = "primary", type = "button", ...props }) {
  return (
    <motion.button
      type={type}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.98 }}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-4 focus:ring-violet-100 disabled:pointer-events-none disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
