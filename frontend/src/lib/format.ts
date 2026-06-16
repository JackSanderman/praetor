import { CaseStatus, Verdict } from './contract';

export function shortAddress(addr: string | null | undefined, size = 4): string {
  if (!addr) return '';
  const a = String(addr);
  if (a.length <= size * 2 + 2) return a;
  return `${a.slice(0, size + 2)}\u2026${a.slice(-size)}`;
}

export function formatFigure(n: number): string {
  if (!Number.isFinite(n)) return '0';
  return new Intl.NumberFormat('en-US').format(Math.round(n));
}

export function sameAddress(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  return a.toLowerCase() === b.toLowerCase();
}

// Role of the connected wallet relative to a case.
export type Role = 'CLAIMANT' | 'RESPONDENT' | 'OBSERVER';

export function roleFor(
  wallet: string | null | undefined,
  claimant: string,
  respondent: string,
): Role {
  if (wallet && sameAddress(wallet, claimant)) return 'CLAIMANT';
  if (wallet && sameAddress(wallet, respondent)) return 'RESPONDENT';
  return 'OBSERVER';
}

export interface ColorMeta {
  color: string;
  label: string;
}

export const STATUS_META: Record<CaseStatus, ColorMeta> = {
  OPEN: { color: 'var(--lapis)', label: 'Awaiting answer' },
  ANSWERED: { color: 'var(--platinum)', label: 'Ready for ruling' },
  RULED: { color: 'var(--platinum)', label: 'Opinion entered' },
};

export function statusMeta(s: CaseStatus): ColorMeta {
  return STATUS_META[s] ?? STATUS_META.OPEN;
}

export const VERDICT_META: Record<Exclude<Verdict, ''>, ColorMeta> = {
  FOR_CLAIMANT: { color: 'var(--lapis)', label: 'For the claimant' },
  FOR_RESPONDENT: { color: 'var(--platinum)', label: 'For the respondent' },
};

export function verdictMeta(v: Verdict): ColorMeta {
  if (v === 'FOR_CLAIMANT' || v === 'FOR_RESPONDENT') return VERDICT_META[v];
  return { color: 'var(--muted)', label: 'Undecided' };
}

export function verdictParty(v: Verdict): 'claimant' | 'respondent' | '' {
  if (v === 'FOR_CLAIMANT') return 'claimant';
  if (v === 'FOR_RESPONDENT') return 'respondent';
  return '';
}
