'use client';

import { BookMarked } from 'lucide-react';
import { Precedent } from '@/lib/contract';
import { verdictMeta } from '@/lib/format';
import { EmptyState } from './EmptyState';

interface CitatorProps {
  precedents: Precedent[];
  onOpenCase: (caseId: string) => void;
}

// The precedent corpus: a separate citator list of the standing body of law,
// each holding traceable back to the opinion that established it.
export function Citator({ precedents, onOpenCase }: CitatorProps) {
  return (
    <section
      id="citator"
      className="border-b border-[var(--hairline)] px-6 py-20"
      aria-label="The body of law"
    >
      <div className="mx-auto w-full max-w-5xl">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="eyebrow">The citator</span>
            <h2 className="mt-4 font-display text-3xl text-platinum sm:text-4xl">
              The standing body of law
            </h2>
          </div>
          <span className="figure hidden text-sm text-muted sm:block">
            {precedents.length} {precedents.length === 1 ? 'precedent' : 'precedents'}
          </span>
        </div>
        <hr className="rule-engraved my-10" />

        {precedents.length === 0 ? (
          <EmptyState
            title="The corpus is yet unwritten"
            body="No precedent stands. The first ruling the Magistrate enters will become the court's authority of first impression and anchor every dispute thereafter."
          />
        ) : (
          <ol className="grid gap-px overflow-hidden rounded-sm border border-[var(--hairline)] bg-[var(--hairline)] md:grid-cols-2">
            {precedents.map((p) => {
              const meta = verdictMeta(p.winner);
              return (
                <li key={p.id} className="bg-[var(--plane)] p-6">
                  <div className="flex items-center justify-between">
                    <span className="mono text-[0.66rem] uppercase tracking-wider text-lapis">{p.id}</span>
                    <BookMarked size={15} className="text-muted" aria-hidden />
                  </div>
                  <p className="mt-3 font-display text-lg italic leading-relaxed text-parchment">
                    {p.holding || 'Holding on record'}
                  </p>
                  <div className="mt-4 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => onOpenCase(p.from_case)}
                      className="mono text-[0.66rem] uppercase tracking-wider text-muted transition-colors hover:text-platinum"
                    >
                      from {p.from_case}
                    </button>
                    <span className="mono text-[0.62rem] uppercase tracking-wider" style={{ color: meta.color }}>
                      {meta.label}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}
