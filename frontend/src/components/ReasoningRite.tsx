'use client';

import { FileText, MessagesSquare, Scale, Stamp } from 'lucide-react';

const STEPS = [
  {
    icon: FileText,
    step: 'I',
    title: 'A claim is filed',
    body: 'The claimant opens a cause with a title and a brief stating the wrong and the relief sought. The filing is recorded verbatim on chain.',
  },
  {
    icon: MessagesSquare,
    step: 'II',
    title: 'The respondent answers',
    body: 'The opposing party files an answering brief. Now two arguments stand against each other, not one submission judged in isolation.',
  },
  {
    icon: Scale,
    step: 'III',
    title: 'The Magistrate deliberates',
    body: 'An impartial AI judge weighs both briefs on the merits and applies the standing precedent. Validators re-run the reasoning and must agree under consensus.',
  },
  {
    icon: Stamp,
    step: 'IV',
    title: 'Precedent is sealed',
    body: 'The verdict and its one-line holding are entered, then recorded as a binding precedent that constrains every case the court hears after it.',
  },
];

// The "how the court reasons" rite: an engraved four-step procession.
export function ReasoningRite() {
  return (
    <section id="reasoning" className="border-b border-[var(--hairline)] px-6 py-20" aria-label="How the court reasons">
      <div className="mx-auto w-full max-w-5xl">
        <span className="eyebrow">The rite of judgment</span>
        <h2 className="mt-4 max-w-2xl font-display text-3xl text-platinum sm:text-4xl">
          How the court reasons toward a binding rule
        </h2>
        <hr className="rule-engraved my-10" />
        <ol className="grid gap-px overflow-hidden rounded-sm border border-[var(--hairline)] bg-[var(--hairline)] sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, step, title, body }) => (
            <li key={step} className="bg-[var(--plane)] p-6">
              <div className="flex items-center justify-between">
                <Icon size={20} className="text-lapis" aria-hidden />
                <span className="font-display text-2xl text-[var(--hairline-strong)]">{step}</span>
              </div>
              <h3 className="mt-5 font-display text-xl text-platinum">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
