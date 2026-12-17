import { useEffect, useId, useState, type SyntheticEvent } from 'react';
import { IslandErrorBoundary } from './IslandErrorBoundary';
import {
  readIssueStorage,
  saveStageCommitment,
  subscribeIssueStorage,
} from '@/lib/storage';
import type { Language, StageCommitment } from '@/lib/types';

export interface ForcedCommitmentProps {
  issueNumber: string;
  stageId: string;
  stageLabel: string;
  stageType?: 'descriptive' | 'diagnostic';
  promptQuestion: string;
  documentedReality: string;
  clinicalTakeaway: string;
  language?: Language;
}

function ForcedCommitmentInner({
  issueNumber,
  stageId,
  stageLabel,
  stageType,
  promptQuestion,
  documentedReality,
  clinicalTakeaway,
  language = 'en',
}: ForcedCommitmentProps) {
  const [leadingHypothesis, setLeadingHypothesis] = useState('');
  const [dangerousAlternative, setDangerousAlternative] = useState('');
  const [falsifyingFinding, setFalsifyingFinding] = useState('');
  const [confidence, setConfidence] = useState(50);
  const [savedRecord, setSavedRecord] = useState<StageCommitment | null>(null);
  const [validationError, setValidationError] = useState('');

  const headingId = useId();
  const hypId = useId();
  const altId = useId();
  const falsifyId = useId();
  const confId = useId();

  const isFr = language === 'fr';

  const stageTypeBadge =
    stageType === 'descriptive'
      ? isFr
        ? 'Étape 1\u00A0— Regard descriptif'
        : 'Gate 1 — Descriptive Eyes'
      : stageType === 'diagnostic'
        ? isFr
          ? 'Étape 2\u00A0— Regard diagnostique'
          : 'Gate 2 — Diagnostic Eyes'
        : isFr
          ? 'Point d’inflexion clinique'
          : 'Clinical Inflection Point';

  useEffect(() => {
    const syncFromStorage = () => {
      const store = readIssueStorage(issueNumber);
      const existing = store.commitments[stageId] ?? null;
      setSavedRecord(existing);
      if (existing) {
        setLeadingHypothesis(existing.leadingHypothesis);
        setDangerousAlternative(existing.dangerousAlternative);
        setFalsifyingFinding(existing.falsifyingFinding);
        setConfidence(existing.confidence);
      } else {
        setLeadingHypothesis('');
        setDangerousAlternative('');
        setFalsifyingFinding('');
        setConfidence(50);
      }
    };

    syncFromStorage();
    return subscribeIssueStorage(issueNumber, () => {
      syncFromStorage();
    });
  }, [issueNumber, stageId]);

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!leadingHypothesis.trim() || !dangerousAlternative.trim()) {
      setValidationError(
        isFr
          ? 'Veuillez saisir votre hypothèse principale et l’alternative la plus dangereuse (ou utiliser «\u00A0Passer à la révélation\u00A0»).'
          : 'Please enter both your leading hypothesis and most dangerous alternative (or choose "Skip to Reveal").'
      );
      return;
    }

    setValidationError('');
    const record: StageCommitment = {
      stageId,
      stageLabel,
      leadingHypothesis: leadingHypothesis.trim(),
      dangerousAlternative: dangerousAlternative.trim(),
      falsifyingFinding: falsifyingFinding.trim() || (isFr ? 'Non précisé' : 'Not specified'),
      confidence,
      skipped: false,
      submittedAt: new Date().toISOString(),
      documentedReality,
    };

    saveStageCommitment(issueNumber, record);
    setSavedRecord(record);
  };

  const handleSkipToReveal = () => {
    setValidationError('');
    const record: StageCommitment = {
      stageId,
      stageLabel,
      leadingHypothesis: isFr ? 'Passé (sans engagement écrit)' : 'Skipped (uncommitted)',
      dangerousAlternative: '—',
      falsifyingFinding: '—',
      confidence: 0,
      skipped: true,
      submittedAt: new Date().toISOString(),
      documentedReality,
    };

    saveStageCommitment(issueNumber, record);
    setSavedRecord(record);
  };

  const handleEdit = () => {
    setSavedRecord(null);
  };

  return (
    <section
      aria-labelledby={headingId}
      className="tic-card my-8 rounded border border-rule-strong border-t-2 border-t-tan bg-surface p-5 font-sans sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
        <span className="font-mono text-sm font-semibold text-tan">
          {stageTypeBadge} · {stageLabel}
        </span>
        <span className="font-mono text-sm text-hint">
          {isFr ? 'Aucun indice QCM' : 'Zero Multiple-Choice Hints'}
        </span>
      </div>

      <h3
        id={headingId}
        className="mt-3 font-sans text-xl font-bold leading-snug text-tan"
      >
        {promptQuestion}
      </h3>

      {!savedRecord ? (
        <form onSubmit={handleSubmit} className="no-print mt-4 space-y-4">
          <div>
            <label
              htmlFor={hypId}
              className="block text-sm font-semibold text-ink"
            >
              {isFr ? '(a) Hypothèse principale' : '(a) Leading Hypothesis'}
            </label>
            <input
              id={hypId}
              type="text"
              value={leadingHypothesis}
              onChange={(e) => setLeadingHypothesis(e.target.value)}
              placeholder={
                isFr
                  ? 'Quel mécanisme ou diagnostic explique le mieux le tableau actuel\u00A0?'
                  : 'What single diagnosis or mechanism best explains the presentation?'
              }
              className="mt-1.5 w-full rounded border border-rule bg-coal px-3 py-2.5 text-base text-ink placeholder:text-dim focus:border-orange focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor={altId}
              className="block text-sm font-semibold text-ink"
            >
              {isFr
                ? '(b) Alternative la plus dangereuse à ne pas manquer'
                : '(b) Most Dangerous Alternative'}
            </label>
            <input
              id={altId}
              type="text"
              value={dangerousAlternative}
              onChange={(e) => setDangerousAlternative(e.target.value)}
              placeholder={
                isFr
                  ? 'Quel diagnostic mortel ou urgent faut-il écarter activement\u00A0?'
                  : 'Which time-critical or fatal condition must not be missed?'
              }
              className="mt-1.5 w-full rounded border border-rule bg-coal px-3 py-2.5 text-base text-ink placeholder:text-dim focus:border-orange focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor={falsifyId}
              className="block text-sm font-semibold text-ink"
            >
              {isFr
                ? '(c) Donnée qui vous ferait changer d’avis'
                : '(c) Finding That Would Change Your Mind'}
            </label>
            <input
              id={falsifyId}
              type="text"
              value={falsifyingFinding}
              onChange={(e) => setFalsifyingFinding(e.target.value)}
              placeholder={
                isFr
                  ? 'Quel signe clinique ou résultat biologique réfuterait votre hypothèse\u00A0?'
                  : 'Which lab value, vital sign, or exam finding would falsify your hypothesis?'
              }
              className="mt-1.5 w-full rounded border border-rule bg-coal px-3 py-2.5 text-base text-ink placeholder:text-dim focus:border-orange focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={confId}
                className="text-sm font-semibold text-ink"
              >
                {isFr ? '(d) Niveau de confiance diagnostique' : '(d) Diagnostic Confidence'}
              </label>
              <span className="font-mono text-sm font-bold tabular-nums text-orange">
                {confidence}%
              </span>
            </div>
            <input
              id={confId}
              type="range"
              min={0}
              max={100}
              step={5}
              value={confidence}
              onChange={(e) => setConfidence(Number(e.target.value))}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={confidence}
              className="tic-slider mt-1"
            />
            <div className="flex justify-between font-mono text-sm tabular-nums text-dim">
              <span>0% ({isFr ? 'Incertitude totale' : 'Pure uncertainty'})</span>
              <span>50%</span>
              <span>100% ({isFr ? 'Certitude' : 'Certainty'})</span>
            </div>
          </div>

          {validationError && (
            <p role="alert" className="text-sm font-semibold text-orange">
              {validationError}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              className="cursor-pointer rounded bg-orange px-4 py-2.5 text-sm font-bold text-[#120b05] transition-colors hover:bg-orange-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
            >
              {isFr ? 'Verrouiller mon raisonnement & Révéler' : 'Lock Hypothesis & Reveal'}
            </button>

            <button
              type="button"
              onClick={handleSkipToReveal}
              className="cursor-pointer rounded border border-rule-strong bg-coal px-4 py-2.5 text-sm font-medium text-hint transition-colors hover:border-tan hover:text-tan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
            >
              {isFr ? 'Passer à la révélation' : 'Skip to Reveal'}
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="rounded border border-rule bg-coal p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-sm font-semibold text-hint">
                {isFr ? 'Votre engagement enregistré' : 'Your Recorded Commitment'}
              </span>
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-bold tabular-nums text-orange">
                  {savedRecord.skipped
                    ? isFr
                      ? 'Passé'
                      : 'Skipped'
                    : `${isFr ? 'Confiance\u00A0: ' : 'Confidence: '}${savedRecord.confidence}%`}
                </span>
                <button
                  type="button"
                  onClick={handleEdit}
                  className="no-print cursor-pointer font-mono text-sm text-hint underline hover:text-tan"
                >
                  {isFr ? 'Modifier' : 'Revise'}
                </button>
              </div>
            </div>

            {!savedRecord.skipped && (
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="font-semibold text-hint">
                    {isFr ? 'Hypothèse principale' : 'Leading Hypothesis'}
                  </dt>
                  <dd className="mt-1 text-ink">{savedRecord.leadingHypothesis}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-hint">
                    {isFr ? 'Alternative dangereuse' : 'Dangerous Alternative'}
                  </dt>
                  <dd className="mt-1 text-ink">{savedRecord.dangerousAlternative}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-hint">
                    {isFr ? 'Critère de réfutation' : 'Change-My-Mind Finding'}
                  </dt>
                  <dd className="mt-1 text-ink">{savedRecord.falsifyingFinding}</dd>
                </div>
              </dl>
            )}
          </div>

          <div className="rounded border-l-4 border-orange bg-coal p-4">
            <p className="font-mono text-sm font-bold text-orange">
              {isFr ? 'Réalité clinique documentée' : 'Documented Clinical Reality'}
            </p>
            <p className="mt-1.5 font-sans text-base leading-[1.42] text-ink">
              {documentedReality}
            </p>
            <p className="mt-2.5 border-t border-rule pt-2.5 text-sm leading-[1.45] text-hint">
              <strong className="text-tan">
                {isFr ? 'Enseignement clinique\u00A0: ' : 'Reasoning Anchor: '}
              </strong>
              {clinicalTakeaway}
            </p>
          </div>
        </div>
      )}

      {/* Print fallback when reader hasn't submitted interactively */}
      {!savedRecord && (
        <div className="print-only mt-4 rounded border border-rule bg-coal p-4 text-sm">
          <p className="font-mono font-bold">
            {isFr ? 'Réalité clinique documentée (Imprimé)' : 'Documented Clinical Reality (Print Summary)'}
          </p>
          <p className="mt-1 text-base">{documentedReality}</p>
          <p className="mt-1 text-hint">{clinicalTakeaway}</p>
        </div>
      )}
    </section>
  );
}

export function ForcedCommitment(props: ForcedCommitmentProps) {
  return (
    <IslandErrorBoundary
      componentName="ForcedCommitment"
      fallbackText={props.documentedReality}
    >
      <ForcedCommitmentInner {...props} />
    </IslandErrorBoundary>
  );
}

export default ForcedCommitment;
