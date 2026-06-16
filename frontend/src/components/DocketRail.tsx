'use client';

import { Case } from '@/lib/contract';
import { statusMeta, verdictMeta } from '@/lib/format';
import { Seal } from './Seal';
import { WalletControl } from './WalletControl';
import { DocketSkeleton } from './Skeleton';
import type { WalletState } from '@/hooks/useWallet';

interface DocketRailProps {
  cases: Case[];
  loading: boolean;
  selectedId: string | null;
  onSelect: (c: Case) => void;
  wallet: WalletState;
}

function statusGlyph(c: Case): { dot: string; label: string } {
  if (c.status === 'RULED') return { dot: verdictMeta(c.verdict).color, label: verdictMeta(c.verdict).label };
  return { dot: statusMeta(c.status).color, label: statusMeta(c.status).label };
}

export function DocketRail({ cases, loading, selectedId, onSelect, wallet }: DocketRailProps) {
  return (
    <aside
      className="flex h-full flex-col border-l border-[var(--hairline)] bg-[var(--raised)]/70 backdrop-blur-sm"
      aria-label="Court docket"
    >
      {/* rail head: the seal and wordmark */}
      <div className="flex items-center gap-3 border-b border-[var(--hairline)] px-5 py-5">
        <Seal size={40} />
        <div>
          <div className="font-display text-lg leading-none tracking-wider-2 text-platinum">PRAETOR</div>
          <div className="eyebrow mt-1.5">Court of precedent</div>
        </div>
      </div>

      {/* the live docket of case numbers down the rail */}
      <div className="flex items-center justify-between px-5 pb-2 pt-4">
        <span className="eyebrow">The docket</span>
        <span className="figure text-[0.7rem] text-muted">{cases.length}</span>
      </div>
      <nav className="min-h-0 flex-1 overflow-y-auto px-3 pb-3" aria-label="Filed cases">
        {loading && cases.length === 0 ? (
          <div className="px-2">
            <DocketSkeleton />
          </div>
        ) : cases.length === 0 ? (
          <p className="px-2 py-6 text-center text-xs leading-relaxed text-muted">
            No cause has yet been called. The docket opens with the first claim.
          </p>
        ) : (
          <ul className="space-y-1.5">
            {cases.map((c) => {
              const g = statusGlyph(c);
              const active = c.id === selectedId;
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(c)}
                    aria-current={active ? 'true' : undefined}
                    className={`group w-full rounded-sm border px-3 py-2.5 text-left transition-colors ${
                      active
                        ? 'border-lapis bg-[var(--lapis)]/10'
                        : 'border-transparent hover:border-[var(--hairline-strong)] hover:bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="mono text-[0.66rem] uppercase tracking-wider text-muted">
                        {c.id}
                      </span>
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ background: g.dot }}
                        aria-hidden
                      />
                    </div>
                    <p className="mt-1 line-clamp-2 font-display text-sm leading-snug text-platinum">
                      {c.title}
                    </p>
                    <p className="mt-0.5 text-[0.66rem] text-muted">{g.label}</p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>

      {/* rail foot: the wallet control */}
      <div className="border-t border-[var(--hairline)] px-5 py-4">
        <WalletControl wallet={wallet} />
      </div>
    </aside>
  );
}
