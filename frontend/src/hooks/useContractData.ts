'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Case,
  fetchCase,
  fetchCases,
  fetchPrecedents,
  fetchStats,
  Precedent,
  Stats,
} from '@/lib/contract';

const POLL_MS = 90_000;

interface Classified {
  message: string;
  diagnostic: boolean;
}

function classifyError(e: unknown): Classified {
  const msg = String(e);
  if (/contract not found|execution reverted|no contract/i.test(msg)) {
    return {
      message: 'No court is recorded at the configured address on Bradbury.',
      diagnostic: true,
    };
  }
  if (/rate limit|429|too many/i.test(msg)) {
    return { message: 'The clerk is rate limiting reads. Retrying shortly.', diagnostic: false };
  }
  return {
    message: 'The court record is unreachable. Check your connection and retry.',
    diagnostic: false,
  };
}

function deriveStats(cases: Case[], precedents: Precedent[]): Stats {
  const rulings = cases.filter((c) => c.status === 'RULED').length;
  return { cases: cases.length, rulings, precedents: precedents.length };
}

// ---- docket data (cases + precedents + derived stats) --------------------

export interface DocketData {
  cases: Case[];
  precedents: Precedent[];
  stats: Stats | null;
  loading: boolean;
  error: string | null;
  diagnostic: boolean;
  refresh: () => Promise<void>;
  setBusy: (busy: boolean) => void;
}

export function useDocketData(): DocketData {
  const [cases, setCases] = useState<Case[]>([]);
  const [precedents, setPrecedents] = useState<Precedent[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [diagnostic, setDiagnostic] = useState(false);

  const alive = useRef(true);
  const busy = useRef(false);

  const load = useCallback(async () => {
    try {
      // One authoritative read per cycle; stats are derived client-side and
      // reconciled against the contract counter when available.
      const [cs, ps, st] = await Promise.all([
        fetchCases(0),
        fetchPrecedents(0),
        fetchStats().catch(() => null),
      ]);
      if (!alive.current) return;
      setCases(cs);
      setPrecedents(ps);
      setStats(st ?? deriveStats(cs, ps));
      setError(null);
      setDiagnostic(false);
    } catch (e) {
      if (!alive.current) return;
      const c = classifyError(e);
      setError(c.message);
      setDiagnostic(c.diagnostic);
    } finally {
      if (alive.current) setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    await load();
  }, [load]);

  const setBusy = useCallback((b: boolean) => {
    busy.current = b;
  }, []);

  useEffect(() => {
    alive.current = true;
    load();
    const id = setInterval(() => {
      if (busy.current) return; // pause polling entirely while a tx is in flight
      load();
    }, POLL_MS);
    return () => {
      alive.current = false;
      clearInterval(id);
    };
  }, [load]);

  return { cases, precedents, stats, loading, error, diagnostic, refresh, setBusy };
}
