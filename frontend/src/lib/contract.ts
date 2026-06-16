import { createClient } from 'genlayer-js';
import { testnetBradbury } from 'genlayer-js/chains';

// PRAETOR contract on GenLayer Bradbury Testnet.
// The parent wires the real address and deploy tx after deployment.
export const CONTRACT_ADDRESS =
  '0xDd7D04dE8Cf3ccfDfE9C485eD46ADE44eDf4Bc0F' as const;
export const DEPLOY_TX =
  '0x5a53239a25f0c04dc647ac1e872a1b28840a4a8683902dc306dd52eee8e5dda0' as const;
export const EXPLORER = 'https://explorer-bradbury.genlayer.com';
export const FAUCET = 'https://testnet-faucet.genlayer.foundation/';

// Typed as string so the literal equality check below does not trip TS2367
// once a real, non-zero address is wired in by the parent.
const ZERO: string = '0x0000000000000000000000000000000000000000';
export const IS_DEPLOYED: boolean = (CONTRACT_ADDRESS as string) !== ZERO;

export const readClient = createClient({ chain: testnetBradbury });

export const makeWalletClient = (account: `0x${string}`) =>
  createClient({ chain: testnetBradbury, account });

export type WalletClient = ReturnType<typeof makeWalletClient>;

const ADDRESS = CONTRACT_ADDRESS as `0x${string}`;

// ---- char limits mirrored from the contract -----------------------------

export const LIMITS = {
  title: { min: 3, max: 80 },
  brief: { min: 20, max: 600 },
} as const;

// ---- shapes returned by the contract views -------------------------------

export type Verdict = 'FOR_CLAIMANT' | 'FOR_RESPONDENT' | '';
export type CaseStatus = 'OPEN' | 'ANSWERED' | 'RULED';

export interface Case {
  id: string;
  title: string;
  claim: string;
  claimant_hex: string;
  defense: string;
  respondent_hex: string;
  status: CaseStatus;
  verdict: Verdict;
  confidence: number;
  holding: string;
  applied: string[];
  created: number;
}

export interface Precedent {
  id: string;
  holding: string;
  from_case: string;
  winner: Verdict;
}

export interface Stats {
  cases: number;
  rulings: number;
  precedents: number;
}

// ---- resilient reads -----------------------------------------------------

export async function withRpcRetry<T>(fn: () => Promise<T>, tries = 4): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      if (!/rate limit|429|timeout|network|fetch|too many/i.test(String(e))) throw e;
      // backoff: 2.5s, 5s, 10s, 20s
      await new Promise((r) => setTimeout(r, 2500 * 2 ** i));
    }
  }
  throw last;
}

function toRecord<T>(value: unknown): T {
  if (value instanceof Map) {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of value.entries()) obj[String(k)] = normalize(v);
    return obj as T;
  }
  return value as T;
}

function normalize(value: unknown): unknown {
  if (value instanceof Map) return toRecord(value);
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === 'bigint') return value.toString();
  return value;
}

function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'bigint') return Number(v);
  const n = Number(String(v ?? '0'));
  return Number.isFinite(n) ? n : 0;
}

function str(v: unknown): string {
  return String(v ?? '');
}

function strList(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => str(x)).filter((s) => s.length > 0);
  return [];
}

function asStatus(v: unknown): CaseStatus {
  const s = str(v).toUpperCase();
  return s === 'ANSWERED' || s === 'RULED' ? s : 'OPEN';
}

function asVerdict(v: unknown): Verdict {
  const s = str(v).toUpperCase();
  return s === 'FOR_CLAIMANT' || s === 'FOR_RESPONDENT' ? s : '';
}

function asCase(raw: unknown): Case {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    id: str(r.id),
    title: str(r.title),
    claim: str(r.claim),
    claimant_hex: str(r.claimant_hex),
    defense: str(r.defense),
    respondent_hex: str(r.respondent_hex),
    status: asStatus(r.status),
    verdict: asVerdict(r.verdict),
    confidence: num(r.confidence),
    holding: str(r.holding),
    applied: strList(r.applied),
    created: num(r.created),
  };
}

function asPrecedent(raw: unknown): Precedent {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    id: str(r.id),
    holding: str(r.holding),
    from_case: str(r.from_case),
    winner: asVerdict(r.winner),
  };
}

export async function fetchCases(start = 0): Promise<Case[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_cases', args: [start] }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map(asCase);
}

export async function fetchCase(id: string): Promise<Case> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_case', args: [id] }),
  );
  return asCase(normalize(raw));
}

export async function fetchPrecedents(start = 0): Promise<Precedent[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_precedents', args: [start] }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map(asPrecedent);
}

export async function fetchStats(): Promise<Stats> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_stats', args: [] }),
  );
  const r = toRecord<Record<string, unknown>>(normalize(raw));
  return {
    cases: num(r.cases),
    rulings: num(r.rulings),
    precedents: num(r.precedents),
  };
}

// ---- writes --------------------------------------------------------------

export function fileCase(client: WalletClient, title: string, claim: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'file_case',
    args: [title, claim],
    value: 0n,
  });
}

export function answer(client: WalletClient, caseId: string, defense: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'answer',
    args: [caseId, defense],
    value: 0n,
  });
}

export function rule(client: WalletClient, caseId: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'rule',
    args: [caseId],
    value: 0n,
  });
}

// ---- transaction polling -------------------------------------------------

const STATUS_NAME: Record<string, string> = {
  '1': 'PENDING',
  '2': 'PROPOSING',
  '3': 'COMMITTING',
  '4': 'REVEALING',
  '5': 'ACCEPTED',
  '6': 'UNDETERMINED',
  '7': 'FINALIZED',
  '8': 'CANCELED',
  '12': 'VALIDATORS_TIMEOUT',
  '13': 'LEADER_TIMEOUT',
};

export const statusName = (s: unknown): string =>
  STATUS_NAME[String(s)] ?? String(s ?? 'PENDING').toUpperCase();

// LEADER_TIMEOUT / VALIDATORS_TIMEOUT are intentionally absent: the network
// rotates the leader and retries, so keep polling through them.
const TERMINAL = new Set(['ACCEPTED', 'FINALIZED', 'UNDETERMINED', 'CANCELED']);

export interface LeaderDraft {
  verdict: Verdict;
  confidence?: number;
  holding?: string;
}

function pick(obj: unknown, key: string): unknown {
  if (obj instanceof Map) return obj.get(key);
  if (obj && typeof obj === 'object') return (obj as Record<string, unknown>)[key];
  return undefined;
}

export function extractLeaderDraft(tx: unknown): LeaderDraft | null {
  try {
    const receipts = pick(pick(tx, 'consensus_data'), 'leader_receipt');
    const first = Array.isArray(receipts) ? receipts[0] : receipts;
    const b64 = pick(pick(first, 'eq_outputs'), '0');
    if (typeof b64 !== 'string' || b64.length === 0) return null;
    const text = atob(b64);
    for (let i = text.length - 1; i >= 0; i--) {
      if (text[i] !== '{') continue;
      try {
        const obj = JSON.parse(text.slice(i)) as Record<string, unknown>;
        if (obj && typeof obj === 'object' && 'verdict' in obj) {
          return {
            verdict: asVerdict(obj.verdict),
            confidence: obj.confidence !== undefined ? num(obj.confidence) : undefined,
            holding: obj.holding !== undefined ? str(obj.holding) : undefined,
          };
        }
      } catch {
        /* keep scanning toward the start for a parseable object */
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function pollUntilDecided(
  client: WalletClient,
  hash: `0x${string}`,
  onUpdate?: (status: string, draft: LeaderDraft | null) => void,
): Promise<{ status: string; draft: LeaderDraft | null }> {
  let draft: LeaderDraft | null = null;
  for (let i = 0; i < 150; i++) {
    const tx = await client
      .getTransaction({ hash } as Parameters<typeof client.getTransaction>[0])
      .catch(() => null);
    const status = statusName(tx ? (tx as { status?: unknown }).status : 'PENDING');
    draft = extractLeaderDraft(tx) ?? draft;
    onUpdate?.(status, draft);
    if (TERMINAL.has(status)) return { status, draft };
    await new Promise((r) => setTimeout(r, 8000));
  }
  return { status: 'TIMEOUT', draft };
}
