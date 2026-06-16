'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { Gavel, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

// Required confirmation before any write. States plainly that a transaction is
// submitted on Bradbury Testnet and that network fees apply.
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = 'Continue',
  busy,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[130] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px]" onClick={() => !busy && onClose()} />
          <motion.div
            initial={{ y: 18, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 10, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="folio emboss relative w-full max-w-md rounded-sm p-7"
          >
            <button
              type="button"
              onClick={() => !busy && onClose()}
              aria-label="Close"
              className="absolute right-4 top-4 text-muted transition-colors hover:text-platinum"
            >
              <X size={16} aria-hidden />
            </button>
            <div className="flex items-center gap-2.5">
              <Gavel size={18} className="text-lapis" aria-hidden />
              <h3 className="font-display text-xl text-platinum">{title}</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">{body}</p>
            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={busy}
                className="rounded-sm border border-[var(--hairline)] px-4 py-2 text-sm text-muted transition-colors hover:text-platinum disabled:opacity-40"
              >
                Withdraw
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={busy}
                className="rounded-sm bg-lapis px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--lapis-deep)] disabled:opacity-50"
              >
                {busy ? 'Submitting\u2026' : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
