'use client';

import { Wallet, LogOut, AlertTriangle, Droplet } from 'lucide-react';
import { FAUCET } from '@/lib/contract';
import { shortAddress } from '@/lib/format';
import { Copyable } from './Copyable';
import type { WalletState } from '@/hooks/useWallet';

// Wallet control pinned at the foot of the docket rail.
export function WalletControl({ wallet }: { wallet: WalletState }) {
  if (!wallet.address) {
    return (
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={wallet.connect}
          disabled={wallet.connecting}
          className="flex w-full items-center justify-center gap-2 rounded-sm bg-lapis px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--lapis-deep)] disabled:opacity-50"
        >
          <Wallet size={15} aria-hidden />
          {wallet.connecting ? 'Connecting\u2026' : 'Connect wallet'}
        </button>
        {wallet.error ? <p className="text-xs leading-relaxed text-muted">{wallet.error}</p> : null}
        <p className="text-[0.68rem] leading-relaxed text-muted">
          Connect to file, answer, or move a case for ruling on Bradbury Testnet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {!wallet.onChain ? (
        <div className="flex items-start gap-2 rounded-sm border border-[var(--crimson)] px-3 py-2">
          <AlertTriangle size={13} className="dissent mt-0.5 shrink-0" aria-hidden />
          <p className="text-[0.7rem] leading-relaxed text-platinum">
            Wrong network. Switch to Bradbury Testnet to act.
          </p>
        </div>
      ) : null}
      <div className="rounded-sm border border-[var(--hairline)] px-3 py-2.5">
        <div className="flex items-center justify-between">
          <span className="eyebrow">Counsel of record</span>
          <button
            type="button"
            onClick={wallet.disconnect}
            aria-label="Disconnect wallet"
            className="text-muted transition-colors hover:text-platinum"
          >
            <LogOut size={13} aria-hidden />
          </button>
        </div>
        <div className="mt-1.5">
          <Copyable value={wallet.address} display={shortAddress(wallet.address, 5)} label="address" />
        </div>
        <div className="mt-1 figure text-[0.7rem] text-muted">
          {wallet.balance ?? '0'} GEN
        </div>
      </div>
      <a
        href={FAUCET}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 mono text-[0.68rem] text-lapis transition-colors hover:underline"
      >
        <Droplet size={11} aria-hidden />
        Bradbury faucet
      </a>
    </div>
  );
}
