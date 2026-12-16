import { useId, useState } from 'react';
import { IslandErrorBoundary } from './IslandErrorBoundary';
import type { Language } from '@/lib/types';

export interface SevenDaysLaterProps {
  title: string;
  setting: string;
  vignette: string;
  question: string;
  clinicalTakeaway: string;
  reasoningPrinciple: string;
  language?: Language;
}

function SevenDaysLaterInner({
  title,
  setting,
  vignette,
  question,
  clinicalTakeaway,
  reasoningPrinciple,
  language = 'en',
}: SevenDaysLaterProps) {
  const [revealed, setRevealed] = useState(false);
  const headingId = useId();
  const panelId = useId();
  const isFr = language === 'fr';

  return (
    <section
      aria-labelledby={headingId}
      className="tic-card my-8 rounded border border-rule bg-paper p-5 font-sans shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
        <span className="font-mono text-[11px] font-semibold tracking-widest text-crimson uppercase">
          {isFr ? 'Acte IV · Transfert en Soins Primaires' : 'Act IV · Primary-Care Transfer'}
        </span>
        <span className="font-mono text-[11px] text-slate-muted">{setting}</span>
      </div>

      <h3 id={headingId} className="mt-3 font-serif text-xl font-semibold text-ink">
        {title}
      </h3>

      <p className="mt-3 font-serif text-base leading-relaxed text-ink">
        {vignette}
      </p>

      <div className="mt-4 rounded bg-paper-warm p-3.5 text-sm font-medium text-ink">
        {question}
      </div>

      <div className="no-print mt-4">
        <button
          type="button"
          aria-expanded={revealed}
          aria-controls={panelId}
          onClick={() => setRevealed((prev) => !prev)}
          className="cursor-pointer rounded bg-ink px-4 py-2 text-xs font-semibold tracking-wide text-paper uppercase transition-colors hover:bg-crimson focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
        >
          {revealed
            ? isFr
              ? 'Masquer la synthèse clinique'
              : 'Hide Clinical Takeaway'
            : isFr
              ? 'Révéler la synthèse fondée sur les preuves'
              : 'Reveal Evidence-Based Takeaway'}
        </button>
      </div>

      <div
        id={panelId}
        className={`${revealed ? 'block' : 'hidden print-only'} mt-4 rounded border-l-4 border-crimson bg-paper-warm p-4`}
      >
        <p className="font-mono text-[11px] font-semibold tracking-wider text-crimson uppercase">
          {isFr ? 'Principe partagé : ' : 'Shared Reasoning Principle: '}
          {reasoningPrinciple}
        </p>
        <p className="mt-1.5 font-serif text-base leading-relaxed text-ink">
          {clinicalTakeaway}
        </p>
      </div>
    </section>
  );
}

export function SevenDaysLater(props: SevenDaysLaterProps) {
  return (
    <IslandErrorBoundary
      componentName="SevenDaysLater"
      fallbackText={props.clinicalTakeaway}
    >
      <SevenDaysLaterInner {...props} />
    </IslandErrorBoundary>
  );
}

export default SevenDaysLater;
