import { useId } from 'react';
import { IslandErrorBoundary } from './IslandErrorBoundary';
import type { Language } from '@/lib/types';

export interface WhatThePaperCouldntTellUsProps {
  gaps: string[];
  methodologicalNote?: string;
  language?: Language;
}

function WhatThePaperCouldntTellUsInner({
  gaps,
  methodologicalNote,
  language = 'en',
}: WhatThePaperCouldntTellUsProps) {
  const headingId = useId();
  const isFr = language === 'fr';

  return (
    <aside
      aria-labelledby={headingId}
      className="tic-card my-8 rounded border border-rule bg-paper-warm p-5 font-sans sm:p-6"
    >
      <div className="border-b border-rule pb-2.5">
        <span className="font-mono text-[11px] font-semibold tracking-widest text-crimson uppercase">
          {isFr ? 'Limites Documentaires' : 'Epistemic Boundaries'}
        </span>
        <h3 id={headingId} className="mt-1 font-serif text-xl font-semibold text-ink">
          {isFr
            ? 'Ce que l’article original ne pouvait pas nous dire'
            : "What the Paper Couldn't Tell Us"}
        </h3>
      </div>

      <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink">
        {gaps.map((gap, index) => (
          <li key={index} className="flex gap-2.5">
            <span
              aria-hidden="true"
              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-crimson"
            />
            <span>{gap}</span>
          </li>
        ))}
      </ul>

      {methodologicalNote && (
        <p className="mt-3 border-t border-rule pt-3 font-mono text-xs leading-relaxed text-slate-muted">
          {methodologicalNote}
        </p>
      )}
    </aside>
  );
}

export function WhatThePaperCouldntTellUs(
  props: WhatThePaperCouldntTellUsProps
) {
  return (
    <IslandErrorBoundary
      componentName="WhatThePaperCouldntTellUs"
      fallbackText={props.gaps.join(' ')}
    >
      <WhatThePaperCouldntTellUsInner {...props} />
    </IslandErrorBoundary>
  );
}

export default WhatThePaperCouldntTellUs;
