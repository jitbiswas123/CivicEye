import { AnimatePresence, motion } from "framer-motion";
import { cn } from "../lib/cn";
import { useToast } from "../state/toast";

export function ToastHost() {
  const { toasts, remove } = useToast();
  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[60] w-full max-w-sm space-y-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            className={cn(
              "pointer-events-auto rounded-2xl border bg-white p-4 shadow-soft",
              t.type === "success" && "border-mint-200",
              t.type === "error" && "border-red-200",
              t.type === "info" && "border-brand-200"
            )}
            onClick={() => remove(t.id)}
            role="button"
          >
            <div className="text-sm font-semibold text-slate-900">{t.title}</div>
            {t.message ? <div className="mt-1 text-sm text-slate-600">{t.message}</div> : null}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

