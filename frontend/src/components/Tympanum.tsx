'use client';

import { motion } from 'framer-motion';
import { ArrowDown, Gavel } from 'lucide-react';
import { Stats } from '@/lib/contract';
import { formatFigure } from '@/lib/format';
import { SealCanvas } from './SealCanvas';

interface TympanumProps {
  stats: Stats | null;
  caseCount: number;
  onBringCase: () => void;
}

// Full-bleed dark tympanum: a rotating embossed seal on canvas, translucent
// opinion-page planes drifting at depth, an engraved kinetic headline, the live
// case count etched, and a bring-a-case CTA inline. No centered marketing card.
export function Tympanum({ stats, caseCount, onBringCase }: TympanumProps) {
  return (
    <section
      className="relative overflow-hidden border-b border-[var(--hairline)]"
      aria-label="The Court"
    >
      {/* drifting opinion-page planes at depth */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="drift-slow absolute -left-10 top-16 h-56 w-44 rotate-[-8deg] rounded-sm border border-[var(--hairline)] bg-[var(--plane)]/60" />
        <div className="drift-slower absolute left-24 top-44 h-40 w-32 rotate-[5deg] rounded-sm border border-[var(--hairline)] bg-[var(--plane)]/40" />
        <div className="drift-slow absolute right-[34%] top-10 h-48 w-36 rotate-[7deg] rounded-sm border border-[var(--hairline)] bg-[var(--plane)]/30" />
      </div>

      {/* the rotating seal, anchored to the right of the content */}
      <div className="pointer-events-none absolute right-[-60px] top-1/2 hidden -translate-y-1/2 opacity-90 lg:block xl:right-6" aria-hidden>
        <SealCanvas size={460} />
      </div>

      <div className="relative mx-auto w-full max-w-5xl px-6 py-20 sm:py-28 lg:py-32">
        <motion.span
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="eyebrow"
        >
          On-chain AI common law / GenLayer Bradbury
        </motion.span>

        <h1 className="etch-in mt-5 max-w-3xl font-display text-5xl leading-[1.04] text-platinum sm:text-6xl lg:text-7xl">
          The Magistrate weighs
          <span className="block text-lapis">two arguments, and precedent.</span>
        </h1>

        <p className="mt-6 max-w-xl text-lg leading-relaxed text-parchment/80">
          A claimant files. A respondent answers. An impartial AI Magistrate rules between the two
          opposing briefs while applying the standing body of law, and every ruling it enters becomes
          binding precedent for the cases that follow.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onBringCase}
            className="inline-flex items-center gap-2 rounded-sm bg-lapis px-6 py-3 text-base font-medium text-white transition-colors hover:bg-[var(--lapis-deep)]"
          >
            <Gavel size={17} aria-hidden />
            Bring a case
          </button>
          <a
            href="#reasoning"
            className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-platinum"
          >
            How the court reasons
            <ArrowDown size={14} aria-hidden />
          </a>
        </div>

        {/* the live case count etched, with the rest of the record */}
        <dl className="mt-14 flex flex-wrap gap-x-12 gap-y-6">
          <Figure label="Cases on the docket" value={formatFigure(caseCount)} live />
          <Figure label="Opinions entered" value={formatFigure(stats?.rulings ?? 0)} />
          <Figure label="Precedents standing" value={formatFigure(stats?.precedents ?? 0)} />
        </dl>
      </div>
    </section>
  );
}

function Figure({ label, value, live }: { label: string; value: string; live?: boolean }) {
  return (
    <div>
      <dt className="eyebrow flex items-center gap-2">
        {live ? <span className="pulse-soft h-1.5 w-1.5 rounded-full bg-lapis" aria-hidden /> : null}
        {label}
      </dt>
      <dd className="figure mt-2 text-4xl text-platinum">{value}</dd>
    </div>
  );
}
