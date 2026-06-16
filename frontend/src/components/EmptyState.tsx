'use client';

import { ScrollText } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  body: string;
  action?: React.ReactNode;
}

// Crafted, on-theme empty state in a juridical voice.
export function EmptyState({ title, body, action }: EmptyStateProps) {
  return (
    <div className="folio emboss flex flex-col items-center rounded-sm px-8 py-14 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[var(--hairline-strong)]">
        <ScrollText size={22} className="text-muted" aria-hidden />
      </div>
      <h3 className="font-display text-xl text-platinum">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{body}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
