'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Loader2, X, AlertTriangle, ExternalLink } from 'lucide-react';
import { useCallback, useState } from 'react';
import { EXPLORER } from '@/lib/contract';

export type ToastKind = 'loading' | 'success' | 'error';

export interface ToastData {
  id: number;
  kind: ToastKind;
  title: string;
  message?: string;
  hash?: string;
  onRetry?: () => void;
}

let nextId = 1;

export interface UseToasts {
  toasts: ToastData[];
  push: (t: Omit<ToastData, 'id'>) => number;
  update: (id: number, patch: Partial<Omit<ToastData, 'id'>>) => void;
  dismiss: (id: number) => void;
}

export function useToasts(): UseToasts {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const push = useCallback((t: Omit<ToastData, 'id'>) => {
    const id = nextId++;
    setToasts((prev) => [...prev, { ...t, id }]);
    if (t.kind === 'success') {
      setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 6500);
    }
    return id;
  }, []);

  const update = useCallback((id: number, patch: Partial<Omit<ToastData, 'id'>>) => {
    setToasts((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    if (patch.kind === 'success') {
      setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 6500);
    }
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((x) => x.id !== id));
  }, []);

  return { toasts, push, update, dismiss };
}

function Icon({ kind }: { kind: ToastKind }) {
  if (kind === 'loading') return <Loader2 size={16} className="animate-spin text-lapis" aria-hidden />;
  if (kind === 'success') return <CheckCircle2 size={16} className="text-lapis" aria-hidden />;
  return <AlertTriangle size={16} className="dissent" aria-hidden />;
}

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastData[];
  onDismiss: (id: number) => void;
}) {
  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-[120] flex w-[min(92vw,22rem)] flex-col gap-2.5"
      role="region"
      aria-label="Court notifications"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, x: 28, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 28, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="folio emboss pointer-events-auto rounded-sm border-l-2 p-3.5"
            style={{ borderLeftColor: t.kind === 'error' ? 'var(--crimson)' : 'var(--lapis)' }}
          >
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5">
                <Icon kind={t.kind} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm leading-tight text-platinum">{t.title}</p>
                {t.message ? (
                  <p className="mt-1 text-xs leading-relaxed text-muted">{t.message}</p>
                ) : null}
                <div className="mt-1.5 flex items-center gap-3">
                  {t.hash ? (
                    <a
                      href={`${EXPLORER}/tx/${t.hash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 mono text-[0.68rem] text-lapis hover:underline"
                    >
                      View on explorer
                      <ExternalLink size={10} aria-hidden />
                    </a>
                  ) : null}
                  {t.onRetry ? (
                    <button
                      type="button"
                      onClick={t.onRetry}
                      className="mono text-[0.68rem] text-muted hover:text-platinum"
                    >
                      Retry
                    </button>
                  ) : null}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onDismiss(t.id)}
                aria-label="Dismiss notification"
                className="text-muted transition-colors hover:text-platinum"
              >
                <X size={14} aria-hidden />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
