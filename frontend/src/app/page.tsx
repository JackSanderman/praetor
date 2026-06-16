'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { answer as answerCase, Case, fileCase, rule as ruleCase } from '@/lib/contract';
import { useDocketData } from '@/hooks/useContractData';
import { useTransaction } from '@/hooks/useTransaction';
import { useWallet } from '@/hooks/useWallet';
import { DataErrorBoundary } from '@/components/DataErrorBoundary';
import { DocketRail } from '@/components/DocketRail';
import { Tympanum } from '@/components/Tympanum';
import { ReasoningRite } from '@/components/ReasoningRite';
import { OpinionsRoom } from '@/components/OpinionsRoom';
import { Citator } from '@/components/Citator';
import { Chamber } from '@/components/Chamber';
import { Footer } from '@/components/Footer';
import { ErrorState } from '@/components/ErrorState';
import { OpinionSkeleton } from '@/components/Skeleton';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ToastStack, useToasts } from '@/components/Toast';

type PendingKind = 'file' | 'answer' | 'rule';
interface Pending {
  kind: PendingKind;
  run: () => void;
}

const CONFIRM_BODY =
  'This submits a transaction on Bradbury Testnet. Network fees apply. Continue?';

function scrollTo(id: string) {
  if (typeof document === 'undefined') return;
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function Page() {
  const wallet = useWallet();
  const toasts = useToasts();
  const docket = useDocketData();

  const fileTx = useTransaction();
  const answerTx = useTransaction();
  const ruleTx = useTransaction();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [rulingId, setRulingId] = useState<string | null>(null);
  const [prefillAnswerId, setPrefillAnswerId] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);

  const selected = useMemo(
    () => docket.cases.find((c) => c.id === selectedId) ?? null,
    [docket.cases, selectedId],
  );

  // Select the most recent cause once the docket first loads.
  useEffect(() => {
    if (!selectedId && docket.cases.length > 0) setSelectedId(docket.cases[0].id);
  }, [docket.cases, selectedId]);

  const selectCase = useCallback((c: Case) => {
    setSelectedId(c.id);
    scrollTo('opinions');
  }, []);

  const openCaseById = useCallback((id: string) => {
    setSelectedId(id);
    scrollTo('opinions');
  }, []);

  // ---- write orchestration (confirm, then run) ---------------------------

  const runFile = useCallback(
    (title: string, claim: string) => {
      if (!wallet.address) return;
      const id = toasts.push({ kind: 'loading', title: 'Filing your claim', message: 'Confirm the signature in your wallet.' });
      fileTx.run({
        account: wallet.address,
        send: (client) => fileCase(client, title, claim),
        onBusy: docket.setBusy,
        onConfirmed: () => {
          toasts.update(id, { kind: 'success', title: 'Claim filed', message: 'Your cause is on the docket.', hash: fileTx.state.hash ?? undefined });
          wallet.refreshBalance();
          docket.refresh();
        },
      });
    },
    [wallet, toasts, fileTx, docket],
  );

  const runAnswer = useCallback(
    (caseId: string, defense: string) => {
      if (!wallet.address) return;
      const id = toasts.push({ kind: 'loading', title: 'Filing your answer', message: 'Confirm the signature in your wallet.' });
      answerTx.run({
        account: wallet.address,
        send: (client) => answerCase(client, caseId, defense),
        onBusy: docket.setBusy,
        onConfirmed: () => {
          toasts.update(id, { kind: 'success', title: 'Answer filed', message: 'Both sides are now of record.', hash: answerTx.state.hash ?? undefined });
          setSelectedId(caseId);
          wallet.refreshBalance();
          docket.refresh();
        },
      });
    },
    [wallet, toasts, answerTx, docket],
  );

  const runRule = useCallback(
    (c: Case) => {
      if (!wallet.address) return;
      setRulingId(c.id);
      setSelectedId(c.id);
      scrollTo('opinions');
      const id = toasts.push({ kind: 'loading', title: 'The bench is deliberating', message: 'The Magistrate rules under consensus. This can take minutes.' });
      ruleTx.run({
        account: wallet.address,
        send: (client) => ruleCase(client, c.id),
        onBusy: docket.setBusy,
        onConfirmed: () => {
          toasts.update(id, { kind: 'success', title: 'The opinion is sealed', message: 'A binding precedent has been entered.', hash: ruleTx.state.hash ?? undefined });
          wallet.refreshBalance();
          docket.refresh();
        },
      });
    },
    [wallet, toasts, ruleTx, docket],
  );

  const requestConfirm = useCallback((kind: PendingKind, run: () => void) => {
    setPending({ kind, run });
  }, []);

  const handleFile = useCallback((title: string, claim: string) => requestConfirm('file', () => runFile(title, claim)), [requestConfirm, runFile]);
  const handleAnswer = useCallback((caseId: string, defense: string) => requestConfirm('answer', () => runAnswer(caseId, defense)), [requestConfirm, runAnswer]);
  const handleRule = useCallback((c: Case) => requestConfirm('rule', () => runRule(c)), [requestConfirm, runRule]);

  const onAnswerFromOpinion = useCallback((c: Case) => {
    setPrefillAnswerId(c.id);
    scrollTo('chamber');
  }, []);

  const fileBusy = ['wallet', 'submitted', 'consensus'].includes(fileTx.state.phase);
  const answerBusy = ['wallet', 'submitted', 'consensus'].includes(answerTx.state.phase);
  const anyBusy = fileBusy || answerBusy;

  // ---- surface tx errors as toasts ---------------------------------------

  useTxError(fileTx.state.phase, fileTx.state.error, (msg) => toasts.push({ kind: 'error', title: 'Filing failed', message: msg }));
  useTxError(answerTx.state.phase, answerTx.state.error, (msg) => toasts.push({ kind: 'error', title: 'Answer failed', message: msg }));
  useTxError(ruleTx.state.phase, ruleTx.state.error, (msg) => {
    setRulingId(null);
    toasts.push({ kind: 'error', title: 'Ruling failed', message: msg });
  });

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[minmax(0,1fr)_var(--rail-w)]">
      <a href="#opinions" className="skip-link">Skip to the reading room</a>

      <main className="min-w-0">
        <Tympanum stats={docket.stats} caseCount={docket.cases.length} onBringCase={() => scrollTo('chamber')} />
        <ReasoningRite />

        <section id="opinions" className="border-b border-[var(--hairline)] px-6 py-20" aria-label="Opinions reading room">
          <div className="mx-auto w-full max-w-5xl">
            <span className="eyebrow">The reading room</span>
            <h2 className="mt-4 font-display text-3xl text-platinum sm:text-4xl">Opinions of the court</h2>
            <hr className="rule-engraved my-10" />
            <DataErrorBoundary>
              {docket.error ? (
                <ErrorState message={docket.error} diagnostic={docket.diagnostic} onRetry={docket.refresh} />
              ) : docket.loading && docket.cases.length === 0 ? (
                <OpinionSkeleton />
              ) : (
                <OpinionsRoom
                  selected={selected}
                  precedents={docket.precedents}
                  wallet={wallet}
                  rulingId={rulingId}
                  ruleTx={ruleTx.state}
                  onRule={handleRule}
                  onAnswer={onAnswerFromOpinion}
                />
              )}
            </DataErrorBoundary>
          </div>
        </section>

        <DataErrorBoundary>
          <Citator precedents={docket.precedents} onOpenCase={openCaseById} />
        </DataErrorBoundary>

        <Chamber
          cases={docket.cases}
          wallet={wallet}
          fileBusy={fileBusy}
          answerBusy={answerBusy}
          prefillAnswerId={prefillAnswerId}
          onFile={handleFile}
          onAnswer={handleAnswer}
        />

        <Footer />
      </main>

      <div className="sticky top-0 hidden h-screen lg:block">
        <DocketRail cases={docket.cases} loading={docket.loading} selectedId={selectedId} onSelect={selectCase} wallet={wallet} />
      </div>

      <ConfirmDialog
        open={pending !== null}
        title={pending?.kind === 'rule' ? 'Call the Magistrate to rule' : pending?.kind === 'answer' ? 'File your answering brief' : 'File your claim'}
        body={CONFIRM_BODY}
        confirmLabel="Submit to the court"
        busy={anyBusy}
        onConfirm={() => {
          pending?.run();
          setPending(null);
        }}
        onClose={() => setPending(null)}
      />

      <ToastStack toasts={toasts.toasts} onDismiss={toasts.dismiss} />
    </div>
  );
}

// Fire a callback once when a transaction transitions into the error phase.
function useTxError(phase: string, error: string | null, onError: (msg: string) => void) {
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (phase === 'error' && error && error !== last.current) {
      last.current = error;
      onError(error);
    }
    if (phase !== 'error') last.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, error]);
}
