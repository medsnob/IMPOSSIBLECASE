import { useEffect, useId, useRef, useState } from 'react';
import { IslandErrorBoundary } from './IslandErrorBoundary';
import { CLASSIFICATION_META } from '@/lib/i18n';
import type { EvidenceClassification, Language } from '@/lib/types';

export interface EvidenceBadgeProps {
  id: string;
  classification: EvidenceClassification;
  claim: string;
  sourceRef: string;
  url?: string;
  language?: Language;
}

function ClassificationIcon({
  classification,
}: {
  classification: EvidenceClassification;
}) {
  const common = {
    width: 12,
    height: 12,
    viewBox: '0 0 16 16',
    fill: 'none',
    'aria-hidden': true as const,
    className: 'shrink-0',
  };

  switch (classification) {
    case 'documented':
      // Solid square + check: chart-documented fact
      return (
        <svg {...common}>
          <rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.75" />
          <path d="M5 8.2L7.1 10.3L11.2 5.8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'established_physiology':
      // Solid circle + pulse dot: established physiology
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="8" cy="8" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'interpretation':
      // Triangle: author clinical inference
      return (
        <svg {...common}>
          <path d="M8 2.2L14 13.2H2L8 2.2Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
          <path d="M8 6.5V9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'unknown':
      // Dashed circle / question: unrecorded gap
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.75" strokeDasharray="2.5 2" />
          <path d="M6.7 6.3C6.9 5.5 7.5 5.1 8.1 5.1C8.8 5.1 9.4 5.5 9.4 6.2C9.4 7 8.1 7.2 8.1 8.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="8.1" cy="10.6" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'simulation':
      // Diamond: quantitative simulation output
      return (
        <svg {...common}>
          <path d="M8 1.8L14.2 8L8 14.2L1.8 8L8 1.8Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
        </svg>
      );
  }
}

function EvidenceBadgeInner({
  id,
  classification,
  claim,
  sourceRef,
  url,
  language = 'en',
}: EvidenceBadgeProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);
  const drawerId = useId();
  const meta = CLASSIFICATION_META[classification];
  const isFr = language === 'fr';
  const label = isFr ? meta.labelFr : meta.labelEn;
  const factType = isFr ? meta.factTypeFr : meta.factTypeEn;

  useEffect(() => {
    if (!open) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleOutside);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [open]);

  return (
    <span ref={containerRef} className="relative inline-block align-baseline">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={drawerId}
        onClick={() => setOpen((prev) => !prev)}
        className={`mx-1 inline-flex cursor-pointer items-center gap-1 rounded border px-1.5 py-0.5 font-sans text-[11px] font-semibold tracking-wide uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson ${meta.bgClass} ${meta.textClass} ${meta.borderClass}`}
      >
        <ClassificationIcon classification={classification} />
        <span>{label}</span>
        <span className="font-mono text-[10px] opacity-75">[{id}]</span>
      </button>

      {open && (
        <span
          id={drawerId}
          role="dialog"
          aria-label={`${label} — ${id}`}
          className="no-print my-2 block w-full max-w-md rounded border border-rule bg-paper p-3.5 font-sans text-xs leading-relaxed text-ink shadow-md sm:min-w-[320px]"
        >
          <span className="flex items-center justify-between gap-2 border-b border-rule pb-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-semibold uppercase ${meta.bgClass} ${meta.textClass} ${meta.borderClass}`}
            >
              <ClassificationIcon classification={classification} />
              <span>{factType}</span>
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={isFr ? 'Fermer la source' : 'Close citation'}
              className="rounded px-1.5 py-0.5 font-mono text-xs text-slate-muted hover:bg-paper-warm hover:text-ink focus-visible:outline-2 focus-visible:outline-crimson"
            >
              ×
            </button>
          </span>

          <span className="mt-2 block text-[13px] font-medium text-ink">
            {claim}
          </span>

          <span className="mt-2 block font-mono text-[11px] text-slate-muted">
            {isFr ? 'Source : ' : 'Source: '}
            {sourceRef}
          </span>

          {url && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] font-medium text-crimson underline underline-offset-2"
            >
              {isFr ? 'Consulter la référence primaire ↗' : 'Verify Primary Record ↗'}
            </a>
          )}
        </span>
      )}
    </span>
  );
}

export function EvidenceBadge(props: EvidenceBadgeProps) {
  return (
    <IslandErrorBoundary
      componentName="EvidenceBadge"
      fallbackText={`[${props.id}] ${props.sourceRef}`}
    >
      <EvidenceBadgeInner {...props} />
    </IslandErrorBoundary>
  );
}

export default EvidenceBadge;
