'use client';

import { AlertTriangle, ExternalLink, RotateCw } from 'lucide-react';
import { EXPLORER } from '@/lib/contract';

interface ErrorStateProps {
  message: string;
  diagnostic?: boolean;
  onRetry?: () => void;
}

// Swapped in for a chain-reading section when a read fails. The hero and rail
// always render; only the data band degrades to this card.
export function ErrorState({ message, diagnostic, onRetry }: ErrorStateProps) {
  return (
    <div className="folio emboss rounded-sm px-7 py-10" role="alert">
      <div className="flex items-start gap-3">
        <AlertTriangle size={18} className={diagnostic ? 'dissent mt-0.5' : 'mt-0.5 text-muted'} aria-hidden />
        <div className="flex-1">
          <h3 className="font-display text-lg text-platinum">The record could not be read</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{message}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {onRetry ? (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-2 rounded-sm border border-[var(--hairline-strong)] px-4 py-2 text-sm text-platinum transition-colors hover:border-lapis hover:text-lapis"
              >
                <RotateCw size={14} aria-hidden />
                Retry the read
              </button>
            ) : null}
            <a
              href={EXPLORER}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 mono text-xs text-muted transition-colors hover:text-platinum"
            >
              Open the explorer
              <ExternalLink size={12} aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
