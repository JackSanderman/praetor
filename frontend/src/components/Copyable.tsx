'use client';

import { useCallback, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyableProps {
  value: string;
  display?: string;
  label?: string;
  className?: string;
}

// Copy-to-clipboard chip for addresses and hashes, rendered in tabular mono.
export function Copyable({ value, display, label, className = '' }: CopyableProps) {
  const [copied, setCopied] = useState(false);

  const onCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard may be blocked */
    }
  }, [value]);

  return (
    <button
      type="button"
      onClick={onCopy}
      title={`Copy ${label ?? 'value'}`}
      aria-label={`Copy ${label ?? value}`}
      className={`group inline-flex items-center gap-1.5 mono text-[0.72rem] text-muted transition-colors hover:text-platinum ${className}`}
    >
      <span className="truncate">{display ?? value}</span>
      {copied ? (
        <Check size={12} className="shrink-0 text-lapis" aria-hidden />
      ) : (
        <Copy size={12} className="shrink-0 opacity-50 group-hover:opacity-100" aria-hidden />
      )}
    </button>
  );
}
