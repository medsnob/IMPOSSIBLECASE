import { useEffect, useId, useState } from 'react';
import { IslandErrorBoundary } from './IslandErrorBoundary';
import {
  clearIssueStorage,
  readIssueStorage,
  subscribeIssueStorage,
} from '@/lib/storage';
import type { Language, ReplayStageConfig, StageCommitment } from '@/lib/types';

export interface ReasoningReplayProps {
  issueNumber: string;
  stages: ReplayStageConfig[];
  language?: Language;
}

function ReasoningReplayInner({
  issueNumber,
  stages,
  language = 'en',
}: ReasoningReplayProps) {
  const [commitments, setCommitments] = useState<Record<string, StageCommitment>>({});
  const [confirmReset, setConfirmReset] = useState(false);
  const headingId = useId();
  const isFr = language === 'fr';

  useEffect(() => {
    const load = () => {
      setCommitments(readIssueStorage(issueNumber).commitments);
    };
    load();
    return subscribeIssueStorage(issueNumber, (next) => {
      setCommitments(next.commitments);
    });
  }, [issueNumber]);

  const handleReset = () => {
    clearIssueStorage(issueNumber);
    setCommitments({});
    setConfirmReset(false);
  };

  const hasAny = Object.keys(commitments).length > 0;

  return (
    <section
      aria-labelledby={headingId}
      className="tic-card my-8 rounded border border-rule bg-paper-warm p-5 font-sans sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-rule pb-3">
        <div>
          <span className="font-mono text-[11px] font-semibold tracking-widest text-crimson uppercase">
            {isFr ? 'Audit d’Ancrage Cognitif' : 'Cognitive Anchoring Audit'}
          </span>
          <h3 id={headingId} className="mt-1 font-serif text-xl font-semibold text-ink">
            {isFr ? 'Relecture de Votre Raisonnement' : 'Reasoning Replay'}
          </h3>
        </div>

        <div className="no-print">
          {!confirmReset ? (
            <button
              type="button"
              disabled={!hasAny}
              onClick={() => setConfirmReset(true)}
              className="cursor-pointer rounded border border-rule bg-paper px-3 py-1.5 font-mono text-xs text-slate-muted transition-colors hover:border-crimson hover:text-crimson disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-crimson"
            >
              {isFr ? 'Réinitialiser mes réponses' : 'Reset My Responses'}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="cursor-pointer rounded bg-crimson px-3 py-1.5 font-mono text-xs font-semibold text-paper"
              >
                {isFr ? 'Confirmer la suppression' : 'Confirm Reset'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="cursor-pointer rounded border border-rule bg-paper px-2.5 py-1.5 font-mono text-xs text-slate-muted"
              >
                {isFr ? 'Annuler' : 'Cancel'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Desktop Table */}
      <div className="mt-4 hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-ink font-mono text-[11px] tracking-wider text-slate-muted uppercase">
              <th className="py-2.5 pr-4">{isFr ? 'Étape' : 'Stage'}</th>
              <th className="py-2.5 pr-4">
                {isFr ? 'Votre hypothèse' : 'Your Hypothesis'}
              </th>
              <th className="py-2.5 pr-4">{isFr ? 'Confiance' : 'Confidence %'}</th>
              <th className="py-2.5">
                {isFr ? 'Réalité documentée' : 'Documented Reality'}
              </th>
            </tr>
          </thead>
          <tbody>
            {stages.map((stage) => {
              const record = commitments[stage.stageId];
              return (
                <tr key={stage.stageId} className="border-b border-rule align-top">
                  <td className="py-3 pr-4 font-mono text-xs font-semibold text-ink">
                    {stage.stageLabel}
                  </td>
                  <td className="py-3 pr-4 text-xs leading-relaxed text-ink">
                    {record ? (
                      <>
                        <p className="font-semibold">{record.leadingHypothesis}</p>
                        {!record.skipped && (
                          <p className="mt-1 text-slate-muted">
                            <span className="font-medium">
                              {isFr ? 'Alt. dangereuse : ' : 'Dangerous alt: '}
                            </span>
                            {record.dangerousAlternative}
                          </p>
                        )}
                      </>
                    ) : (
                      <span className="italic text-slate-muted">
                        {isFr
                          ? 'Non encore soumis ci-dessus'
                          : 'Not yet committed above'}
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs font-semibold text-crimson">
                    {record
                      ? record.skipped
                        ? '—'
                        : `${record.confidence}%`
                      : '—'}
                  </td>
                  <td className="py-3 font-serif text-sm leading-relaxed text-ink">
                    {stage.documentedReality}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Cards */}
      <div className="mt-4 space-y-3 md:hidden">
        {stages.map((stage) => {
          const record = commitments[stage.stageId];
          return (
            <div
              key={stage.stageId}
              className="rounded border border-rule bg-paper p-3.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2 border-b border-rule pb-2">
                <span className="font-mono font-semibold text-ink">
                  {stage.stageLabel}
                </span>
                <span className="font-mono font-semibold text-crimson">
                  {record
                    ? record.skipped
                      ? isFr
                        ? 'Passé'
                        : 'Skipped'
                      : `${record.confidence}%`
                    : '—'}
                </span>
              </div>
              <div className="mt-2">
                <span className="font-semibold text-slate-muted">
                  {isFr ? 'Votre hypothèse : ' : 'Your Hypothesis: '}
                </span>
                <span className="text-ink">
                  {record
                    ? record.leadingHypothesis
                    : isFr
                      ? 'Non encore soumis'
                      : 'Not yet committed'}
                </span>
              </div>
              <div className="mt-2 border-t border-rule pt-2">
                <span className="font-semibold text-crimson">
                  {isFr ? 'Réalité documentée : ' : 'Documented Reality: '}
                </span>
                <span className="font-serif text-sm text-ink">
                  {stage.documentedReality}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Metacognitive Prompt */}
      <blockquote className="mt-5 rounded border-l-4 border-crimson bg-paper p-4 font-serif text-base italic text-ink">
        {isFr
          ? '« À quel moment êtes-vous devenu plus certain que les preuves disponibles ne le justifiaient ? »'
          : '“At what moment did you become more certain than the available evidence justified?”'}
      </blockquote>
    </section>
  );
}

export function ReasoningReplay(props: ReasoningReplayProps) {
  return (
    <IslandErrorBoundary
      componentName="ReasoningReplay"
      fallbackText="Reasoning replay unavailable."
    >
      <ReasoningReplayInner {...props} />
    </IslandErrorBoundary>
  );
}

export default ReasoningReplay;
