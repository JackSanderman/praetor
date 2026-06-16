'use client';

import { CONTRACT_ADDRESS, EXPLORER, IS_DEPLOYED } from '@/lib/contract';
import { Copyable } from './Copyable';
import { Seal } from './Seal';

// A single engraved foundation line, no columns, with the contract address set
// as an imprint beneath it.
export function Footer() {
  return (
    <footer className="border-t border-[var(--hairline)] px-6 py-12" aria-label="Foundation">
      <div className="mx-auto w-full max-w-5xl">
        <hr className="rule-engraved mb-10" />
        <div className="flex flex-col items-center gap-5 text-center">
          <Seal size={36} />
          <p className="max-w-xl font-display text-base italic leading-relaxed text-muted">
            PRAETOR sits as an on-chain court of precedent. Every opinion is entered by an impartial
            AI Magistrate and settled under validator consensus on GenLayer Bradbury Testnet.
          </p>
          <div className="flex flex-col items-center gap-1">
            <span className="eyebrow">Contract of record</span>
            {IS_DEPLOYED ? (
              <a
                href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
                target="_blank"
                rel="noreferrer"
                className="mono text-[0.72rem] text-muted transition-colors hover:text-platinum"
              >
                {CONTRACT_ADDRESS}
              </a>
            ) : (
              <Copyable value={CONTRACT_ADDRESS} label="contract address" />
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
