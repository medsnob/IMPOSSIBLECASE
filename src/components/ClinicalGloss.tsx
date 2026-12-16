import { useEffect, useId, useRef, useState } from 'react';
import { IslandErrorBoundary } from './IslandErrorBoundary';
import type { Language } from '@/lib/types';

export interface ClinicalGlossProps {
  term: string;
  definition: string;
  etymology?: string;
  clinicalNote?: string;
  language?: Language;
}

function ClinicalGlossInner({
  term,
  definition,
  etymology,
  clinicalNote,
  language = 'en',
}: ClinicalGlossProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);
  const popoverId = useId();

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    const onClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [open]);

  const isFr = language === 'fr';

  return (
    <span ref={containerRef} className="relative inline">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={popoverId}
        onClick={() => setOpen((prev) => !prev)}
        className="inline cursor-pointer border-b border-dotted border-crimson/75 bg-transparent p-0 font-inherit text-inherit transition-colors hover:border-solid hover:text-crimson focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
      >
        {term}
        <span className="sr-only">
          {isFr ? ' (afficher la définition clinique)' : ' (toggle clinical gloss)'}
        </span>
      </button>

      {open && (
        <span
          id={popoverId}
          role="region"
          aria-label={term}
          className="no-print my-2 block rounded border border-rule bg-paper-warm p-3.5 font-sans text-sm leading-relaxed text-ink shadow-sm"
        >
          <span className="flex items-start justify-between gap-3">
            <span className="font-semibold text-ink">{term}</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={isFr ? 'Fermer la note' : 'Close gloss'}
              className="shrink-0 rounded px-1.5 py-0.5 font-mono text-xs text-slate-muted hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-crimson"
            >
              ×
            </button>
          </span>
          {etymology && (
            <span className="mt-0.5 block font-mono text-[11px] text-slate-muted">
              {etymology}
            </span>
          )}
          <span className="mt-1.5 block text-[13.5px] text-ink">
            {definition}
          </span>
          {clinicalNote && (
            <span className="mt-1.5 block border-t border-rule pt-1.5 text-xs text-slate-muted">
              {clinicalNote}
            </span>
          )}
        </span>
      )}
    </span>
  );
}

export function ClinicalGloss(props: ClinicalGlossProps) {
  return (
    <IslandErrorBoundary
      componentName="ClinicalGloss"
      fallbackText={`${props.term}: ${props.definition}`}
    >
      <ClinicalGlossInner {...props} />
    </IslandErrorBoundary>
  );
}

export default ClinicalGloss;
