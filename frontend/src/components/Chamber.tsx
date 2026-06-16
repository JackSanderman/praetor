'use client';

import { useEffect, useState } from 'react';
import { FilePlus2, Reply } from 'lucide-react';
import { Case, LIMITS } from '@/lib/contract';
import type { WalletState } from '@/hooks/useWallet';

interface ChamberProps {
  cases: Case[];
  wallet: WalletState;
  fileBusy: boolean;
  answerBusy: boolean;
  prefillAnswerId: string | null;
  onFile: (title: string, claim: string) => void;
  onAnswer: (caseId: string, defense: string) => void;
}

type Tab = 'file' | 'answer';

function Counter({ value, min, max }: { value: number; min: number; max: number }) {
  const ok = value >= min && value <= max;
  return (
    <span className={`figure text-[0.66rem] ${ok ? 'text-muted' : 'dissent'}`}>
      {value}/{max}
    </span>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between">
        <span className="eyebrow">{label}</span>
        {hint}
      </span>
      {children}
    </label>
  );
}

const inputCls =
  'w-full rounded-sm border border-[var(--hairline)] bg-black/20 px-3.5 py-2.5 font-body text-sm text-parchment placeholder:text-muted/60 focus:border-lapis';

export function Chamber({
  cases,
  wallet,
  fileBusy,
  answerBusy,
  prefillAnswerId,
  onFile,
  onAnswer,
}: ChamberProps) {
  const [tab, setTab] = useState<Tab>('file');
  const [title, setTitle] = useState('');
  const [claim, setClaim] = useState('');
  const [answerId, setAnswerId] = useState('');
  const [defense, setDefense] = useState('');

  const openCases = cases.filter((c) => c.status === 'OPEN');

  useEffect(() => {
    if (prefillAnswerId) {
      setTab('answer');
      setAnswerId(prefillAnswerId);
    }
  }, [prefillAnswerId]);

  const ready = Boolean(wallet.address && wallet.onChain);

  const titleOk = title.trim().length >= LIMITS.title.min && title.trim().length <= LIMITS.title.max;
  const claimOk = claim.trim().length >= LIMITS.brief.min && claim.trim().length <= LIMITS.brief.max;
  const fileOk = titleOk && claimOk && ready && !fileBusy;

  const defenseOk =
    defense.trim().length >= LIMITS.brief.min && defense.trim().length <= LIMITS.brief.max;
  const answerOk = Boolean(answerId) && defenseOk && ready && !answerBusy;

  const submitFile = () => {
    if (!fileOk) return;
    onFile(title.trim(), claim.trim());
    setTitle('');
    setClaim('');
  };

  const submitAnswer = () => {
    if (!answerOk) return;
    onAnswer(answerId, defense.trim());
    setDefense('');
  };

  return (
    <section id="chamber" className="px-6 py-20" aria-label="Bring a case">
      <div className="mx-auto w-full max-w-3xl">
        <span className="eyebrow">The chamber</span>
        <h2 className="mt-4 font-display text-3xl text-platinum sm:text-4xl">Bring a case before the court</h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
          File a fresh claim or answer one already on the docket. Each filing is a transaction on
          Bradbury Testnet; the Magistrate rules only once both sides are of record.
        </p>

        <div className="mt-8 inline-flex rounded-sm border border-[var(--hairline)] p-1" role="tablist" aria-label="Filing type">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'file'}
            onClick={() => setTab('file')}
            className={`inline-flex items-center gap-2 rounded-sm px-4 py-2 text-sm transition-colors ${
              tab === 'file' ? 'bg-lapis text-white' : 'text-muted hover:text-platinum'
            }`}
          >
            <FilePlus2 size={14} aria-hidden />
            File a claim
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'answer'}
            onClick={() => setTab('answer')}
            className={`inline-flex items-center gap-2 rounded-sm px-4 py-2 text-sm transition-colors ${
              tab === 'answer' ? 'bg-lapis text-white' : 'text-muted hover:text-platinum'
            }`}
          >
            <Reply size={14} aria-hidden />
            Answer a cause
          </button>
        </div>

        <div className="folio emboss mt-5 rounded-sm p-7">
          {tab === 'file' ? (
            <div className="space-y-5">
              <Field label="Case title" hint={<Counter value={title.trim().length} min={LIMITS.title.min} max={LIMITS.title.max} />}>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={LIMITS.title.max + 20}
                  placeholder="e.g. Meadow v. Hollow over the boundary oak"
                  className={inputCls}
                  aria-label="Case title"
                />
              </Field>
              <Field label="Claimant brief" hint={<Counter value={claim.trim().length} min={LIMITS.brief.min} max={LIMITS.brief.max} />}>
                <textarea
                  value={claim}
                  onChange={(e) => setClaim(e.target.value)}
                  maxLength={LIMITS.brief.max + 40}
                  rows={5}
                  placeholder="State the wrong complained of and the relief you seek, on the merits."
                  className={`${inputCls} resize-y`}
                  aria-label="Claimant brief"
                />
              </Field>
              <button
                type="button"
                onClick={submitFile}
                disabled={!fileOk}
                className="inline-flex items-center gap-2 rounded-sm bg-lapis px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--lapis-deep)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FilePlus2 size={15} aria-hidden />
                {fileBusy ? 'Filing\u2026' : ready ? 'File the claim' : 'Connect to file'}
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              <Field label="Cause to answer" hint={<span />}>
                <select
                  value={answerId}
                  onChange={(e) => setAnswerId(e.target.value)}
                  className={inputCls}
                  aria-label="Select an open case to answer"
                >
                  <option value="">{'Select an open cause\u2026'}</option>
                  {openCases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id}: {c.title}
                    </option>
                  ))}
                </select>
              </Field>
              {openCases.length === 0 ? (
                <p className="text-sm italic text-muted">
                  No cause is presently open for an answer. File a claim first, or wait for one to be filed.
                </p>
              ) : null}
              <Field label="Respondent brief" hint={<Counter value={defense.trim().length} min={LIMITS.brief.min} max={LIMITS.brief.max} />}>
                <textarea
                  value={defense}
                  onChange={(e) => setDefense(e.target.value)}
                  maxLength={LIMITS.brief.max + 40}
                  rows={5}
                  placeholder="Answer the claim on its merits and state your defense."
                  className={`${inputCls} resize-y`}
                  aria-label="Respondent brief"
                />
              </Field>
              <button
                type="button"
                onClick={submitAnswer}
                disabled={!answerOk}
                className="inline-flex items-center gap-2 rounded-sm bg-lapis px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--lapis-deep)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Reply size={15} aria-hidden />
                {answerBusy ? 'Answering\u2026' : ready ? 'File the answer' : 'Connect to answer'}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
