'use client';

import { motion } from 'framer-motion';
import { Gavel, Quote, Scale } from 'lucide-react';
import { Case, EXPLORER, Precedent } from '@/lib/contract';
import { shortAddress, verdictMeta, verdictParty } from '@/lib/format';
import { Copyable } from './Copyable';
import { ConsensusTheater } from './ConsensusTheater';
import { EmptyState } from './EmptyState';
import type { TxState } from '@/hooks/useTransaction';
import type { WalletState } from '@/hooks/useWallet';

interface OpinionsRoomProps {
  selected: Case | null;
  precedents: Precedent[];
  wallet: WalletState;
  rulingId: string | null;
  ruleTx: TxState;
  onRule: (c: Case) => void;
  onAnswer: (c: Case) => void;
}

function Brief({
  side,
  party,
  text,
  addr,
  won,
}: {
  side: string;
  party: string;
  text: string;
  addr: string;
  won: boolean | null;
}) {
  return (
    <div
      className="relative rounded-sm border p-5"
      style={{
        borderColor: won ? 'var(--lapis)' : 'var(--hairline)',
        background: won ? 'rgba(59,110,240,0.06)' : 'transparent',
      }}
    >
      <div className="flex items-center justify-between">
        <span className="eyebrow">{side}</span>
        {won === true ? (
          <span className="mono text-[0.62rem] uppercase tracking-wider text-lapis">prevailed</span>
        ) : null}
      </div>
      <h4 className="mt-2 font-display text-lg text-platinum">{party}</h4>
      {addr ? (
        <div className="mt-1">
          <Copyable value={addr} display={shortAddress(addr, 5)} label="address" />
        </div>
      ) : (
        <p className="mt-1 text-xs italic text-muted">Not yet of record</p>
      )}
      {text ? (
        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-parchment/85">{text}</p>
      ) : (
        <p className="mt-4 text-sm italic text-muted">No brief has been filed.</p>
      )}
    </div>
  );
}

function Citation({ id, precedents }: { id: string; precedents: Precedent[] }) {
  const p = precedents.find((x) => x.id === id);
  return (
    <li className="rounded-sm border border-[var(--hairline)] px-3 py-2">
      <span className="mono text-[0.66rem] uppercase tracking-wider text-lapis">{id}</span>
      {p ? (
        <p className="mt-1 text-sm leading-snug text-parchment/80">{p.holding}</p>
      ) : (
        <p className="mt-1 text-xs italic text-muted">Authority on record</p>
      )}
    </li>
  );
}

export function OpinionsRoom({
  selected,
  precedents,
  wallet,
  rulingId,
  ruleTx,
  onRule,
  onAnswer,
}: OpinionsRoomProps) {
  if (!selected) {
    return (
      <EmptyState
        title="Select a cause from the docket"
        body="The reading room fills with the chosen opinion: the claimant and respondent briefs, the judgment, the holding, and the precedent the Magistrate applied. Choose a case from the rail to begin."
      />
    );
  }

  const c = selected;
  const party = verdictParty(c.verdict);
  const isRulingThis = rulingId === c.id && (ruleTx.phase === 'consensus' || ruleTx.phase === 'submitted' || ruleTx.phase === 'wallet' || (ruleTx.phase === 'confirmed' && c.status !== 'RULED'));

  return (
    <motion.article
      key={c.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="folio emboss rounded-sm p-7 sm:p-9"
      aria-label={`Opinion in ${c.title}`}
    >
      <header>
        <div className="flex flex-wrap items-center gap-3">
          <span className="mono text-[0.66rem] uppercase tracking-wider text-muted">{c.id}</span>
          <span className="h-1 w-1 rounded-full bg-[var(--hairline-strong)]" aria-hidden />
          <span className="mono text-[0.66rem] uppercase tracking-wider" style={{ color: verdictMeta(c.verdict).color }}>
            {c.status === 'RULED' ? 'Opinion entered' : c.status === 'ANSWERED' ? 'Ready for ruling' : 'Awaiting answer'}
          </span>
        </div>
        <h2 className="mt-3 font-display text-3xl leading-tight text-platinum sm:text-4xl">{c.title}</h2>
      </header>

      <hr className="rule-engraved my-7" />

      <div className="grid gap-5 md:grid-cols-2">
        <Brief
          side="Claimant brief"
          party="For the claimant"
          text={c.claim}
          addr={c.claimant_hex}
          won={c.status === 'RULED' ? party === 'claimant' : null}
        />
        <Brief
          side="Respondent brief"
          party="For the respondent"
          text={c.defense}
          addr={c.respondent_hex}
          won={c.status === 'RULED' ? party === 'respondent' : null}
        />
      </div>

      <div className="mt-7">
        {isRulingThis ? (
          <ConsensusTheater tx={ruleTx} />
        ) : c.status === 'RULED' ? (
          <RuledBody c={c} precedents={precedents} />
        ) : c.status === 'ANSWERED' ? (
          <ReadyForRuling c={c} wallet={wallet} onRule={onRule} />
        ) : (
          <AwaitingAnswer c={c} wallet={wallet} onAnswer={onAnswer} />
        )}
      </div>
    </motion.article>
  );
}

function RuledBody({ c, precedents }: { c: Case; precedents: Precedent[] }) {
  const meta = verdictMeta(c.verdict);
  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-sm border border-[var(--hairline-strong)] bg-black/20 p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Scale size={18} className="text-lapis" aria-hidden />
            <span className="eyebrow">The judgment</span>
          </div>
          <span className="figure text-sm text-muted">confidence {c.confidence}</span>
        </div>
        <p className="mt-3 font-display text-3xl" style={{ color: meta.color }}>
          {meta.label}
        </p>
        {c.holding ? (
          <blockquote className="mt-4 flex gap-3 border-l-2 border-lapis pl-4">
            <Quote size={16} className="mt-1 shrink-0 text-muted" aria-hidden />
            <p className="font-display text-lg italic leading-relaxed text-parchment">{c.holding}</p>
          </blockquote>
        ) : null}
        {c.applied.length > 0 ? (
          <div className="mt-5">
            <span className="eyebrow">Precedent applied</span>
            <ul className="mt-2 space-y-1.5">
              {c.applied.map((id) => (
                <Citation key={id} id={id} precedents={precedents} />
              ))}
            </ul>
          </div>
        ) : (
          <p className="mt-5 text-xs italic text-muted">
            No prior precedent governed this dispute. This opinion stands as authority of first impression.
          </p>
        )}
      </motion.div>
    </div>
  );
}

function ReadyForRuling({
  c,
  wallet,
  onRule,
}: {
  c: Case;
  wallet: WalletState;
  onRule: (c: Case) => void;
}) {
  const ready = Boolean(wallet.address && wallet.onChain);
  return (
    <div className="rounded-sm border border-dashed border-[var(--hairline-strong)] p-6 text-center">
      <h3 className="font-display text-xl text-platinum">Both briefs are of record</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
        Call the Magistrate to rule. The bench will weigh both arguments against precedent and seal a
        binding holding under validator consensus.
      </p>
      <button
        type="button"
        onClick={() => (ready ? onRule(c) : wallet.connect())}
        className="mt-5 inline-flex items-center gap-2 rounded-sm bg-lapis px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--lapis-deep)]"
      >
        <Gavel size={16} aria-hidden />
        {ready ? 'Call for ruling' : 'Connect to call for ruling'}
      </button>
    </div>
  );
}

function AwaitingAnswer({
  c,
  wallet,
  onAnswer,
}: {
  c: Case;
  wallet: WalletState;
  onAnswer: (c: Case) => void;
}) {
  const ready = Boolean(wallet.address && wallet.onChain);
  return (
    <div className="rounded-sm border border-dashed border-[var(--hairline-strong)] p-6 text-center">
      <h3 className="font-display text-xl text-platinum">Awaiting the respondent</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
        This cause is open. A respondent must file an answering brief before the Magistrate can rule.
      </p>
      <button
        type="button"
        onClick={() => (ready ? onAnswer(c) : wallet.connect())}
        className="mt-5 inline-flex items-center gap-2 rounded-sm border border-[var(--hairline-strong)] px-6 py-3 text-sm font-medium text-platinum transition-colors hover:border-lapis hover:text-lapis"
      >
        {ready ? 'Answer this cause' : 'Connect to answer'}
      </button>
      <p className="mt-3">
        <a
          href={`${EXPLORER}`}
          target="_blank"
          rel="noreferrer"
          className="mono text-[0.66rem] text-muted hover:text-platinum"
        >
          View the court on the explorer
        </a>
      </p>
    </div>
  );
}
