import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, Trash2, X } from 'lucide-react';

export default function UndoToast({ pendingDeletes, onUndo, onDismissNow }) {
  return (
    <div className="fixed bottom-5 left-4 z-50 flex max-w-sm flex-col gap-2.5 sm:bottom-7 sm:left-7">
      <AnimatePresence>
        {pendingDeletes.map((entry) => (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, x: -30, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -30, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="relative overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-[#0A1128]/95 p-3.5 shadow-royal-gold backdrop-blur-xl"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-300">
                <Trash2 className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">
                  Deleted &ldquo;{entry.label}&rdquo;
                </p>
                <p className="text-xs text-slate-400">
                  Removing permanently in 5 seconds...
                </p>

                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUndo(entry.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#F3D37A] to-[#D4AF37] px-3 py-1 text-xs font-bold text-[#050814] shadow-sm transition hover:brightness-110"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Undo Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => onDismissNow(entry.id)}
                    className="rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-white/10 hover:text-slate-200"
                  >
                    Delete Now
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onDismissNow(entry.id)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Close"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* 5-Second Animated Progress Bar */}
            <motion.div
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 5, ease: 'linear' }}
              style={{ transformOrigin: 'left center' }}
              className="mt-3 h-1 w-full rounded-full bg-gradient-to-r from-[#F3D37A] via-[#D4AF37] to-rose-400"
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
