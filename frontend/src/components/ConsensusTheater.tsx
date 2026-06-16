'use client';

import { motion } from 'framer-motion';
import { Check, Loader2 } from 'lucide-react';
import { LeaderDraft } from '@/lib/contract';
import { verdictMeta } from '@/lib/format';
import type { TxState } from '@/hooks/useTransaction';

interface ConsensusTheaterProps {
  tx: TxState;
}

interface Stage {
  key: string;
  label: string;
  detail: string;
}

const STAGES: Stage[] = [
  { key: 'submitted', label: 'Cause submitted', detail: 'The motion to rule is recorded on chain.' },
  { key: 'consensus', label: 'Magistrate drafting', detail: 'The leader weighs both briefs against precedent.' },
  { key: 'validate', label: 'Validators re-running', detail: 'Independent benches re-argue and must agree.' },
  { key: 'confirmed', label: 'Opinion sealed', detail: 'The ruling is settled under consensus.' },
];

function stageIndex(tx: TxState): number {
  if (tx.phase === 'confirmed') return 3;
  if (tx.phase === 'consensus') {
    // once a leader draft has appeared, the validators are re-running
    return tx.draft ? 2 : 1;
  }
  if (tx.phase === 'submitted' || tx.phase === 'wallet') return 0;
  return 0;
}

function DraftPeek({ draft }: { draft: LeaderDraft }) {
  const meta = verdictMeta(draft.verdict);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-6 rounded-sm border border-dashed border-[var(--hairline-strong)] bg-black/20 p-5"
    >
      <div className="eyebrow text-[var(--lapis)]">Magistrate draft, sealing under consensus</div>
      <div className="mt-3 flex items-baseline gap-3">
        <span className="font-display text-2xl" style={{ color: meta.color }}>
          {meta.label}
        </span>
        {typeof draft.confidence === 'number' ? (
          <span className="figure text-sm text-muted">confidence {draft.confidence}</span>
        ) : null}
      </div>
      {draft.holding ? (
        <p className="mt-3 border-l-2 border-[var(--hairline-strong)] pl-3 font-display text-base italic leading-relaxed text-parchment/80">
          {draft.holding}
        </p>
      ) : null}
      <p className="mt-3 text-[0.7rem] leading-relaxed text-muted">
        This is the leader&apos;s provisional opinion. It is not authoritative until the validators
        agree and the ruling is read back from the contract.
      </p>
    </motion.div>
  );
}

// The signature screen: the deliberation staged as the Magistrate weighing
// precedent, with the leader draft peeked while consensus is still forming.
export function ConsensusTheater({ tx }: ConsensusTheaterProps) {
  const active = stageIndex(tx);

  return (
    <div className="folio emboss rounded-sm p-7" role="status" aria-live="polite">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-xl text-platinum">The bench is deliberating</h3>
        {tx.liveStatus ? (
          <span className="mono rounded-sm border border-[var(--hairline)] px-2 py-1 text-[0.66rem] uppercase tracking-wider text-muted">
            {tx.liveStatus}
          </span>
        ) : null}
      </div>

      <ol className="mt-6 space-y-3">
        {STAGES.map((s, i) => {
          const done = i < active || tx.phase === 'confirmed' && i <= active;
          const current = i === active && tx.phase !== 'confirmed';
          return (
            <li key={s.key} className="flex items-start gap-3">
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                  done
                    ? 'border-lapis bg-[var(--lapis)]/15 text-lapis'
                    : current
                      ? 'border-lapis text-lapis'
                      : 'border-[var(--hairline)] text-muted'
                }`}
              >
                {done ? (
                  <Check size={12} aria-hidden />
                ) : current ? (
                  <Loader2 size={12} className="animate-spin" aria-hidden />
                ) : (
                  <span className="h-1 w-1 rounded-full bg-current" aria-hidden />
                )}
              </span>
              <div>
                <p className={`font-display text-base ${done || current ? 'text-platinum' : 'text-muted'}`}>
                  {s.label}
                </p>
                <p className="text-xs leading-relaxed text-muted">{s.detail}</p>
              </div>
            </li>
          );
        })}
      </ol>

      {tx.draft ? <DraftPeek draft={tx.draft} /> : null}

      <p className="mt-6 text-[0.7rem] leading-relaxed text-muted">
        AI consensus can take several minutes. You may keep this open; the authoritative opinion
        appears the moment the ruling is accepted.
      </p>
    </div>
  );
}
