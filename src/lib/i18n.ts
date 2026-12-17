import type { EvidenceClassification, Language } from './types';

export interface UiStrings {
  siteName: string;
  tagline: string;
  navArchive: string;
  navErrata: string;
  navRss: string;
  switchLangLabel: string;
  switchLangHref: string;
  clinicallyReviewed: string;
  pendingReviewBanner: string;
  pendingReviewNote: string;
  issueLabel: string;
  versionLabel: string;
  readingTimeSuffix: string;
  publishedLabel: string;
  reviewedLabel: string;
  authorScopeLabel: string;
  sourceLedgerHeading: string;
  primaryPaperLabel: string;
  journalLabel: string;
  licenseLabel: string;
  photoAuditLabel: string;
  dignityAuditLabel: string;
  passedLabel: string;
  evidenceLedgerHeading: string;
  evidenceLedgerSubtitle: string;
  errataHeading: string;
  noErrata: string;
  acts: Array<{ id: string; shortLabel: string; label: string }>;
  pacingRangeLabel: string;
  footerDisclaimerTitle: string;
  footerDisclaimerBody: string;
  supportPublication: string;
  errataArchiveLink: string;
  rssLink: string;
  notFoundHeading: string;
  notFoundBody: string;
  returnArchive: string;
}

const EN_STRINGS: UiStrings = {
  siteName: 'THE IMPOSSIBLE CASE',
  tagline: 'Primary-Literature Medical Documentary & Active Clinical Reasoning',
  navArchive: 'Archive',
  navErrata: 'Errata',
  navRss: 'RSS',
  switchLangLabel: 'FR',
  switchLangHref: '/fr/',
  clinicallyReviewed: 'Clinically Reviewed',
  pendingReviewBanner: 'Draft — Pending Clinical Review',
  pendingReviewNote:
    'This edition has not yet completed independent specialist clinical peer review.',
  issueLabel: 'Issue',
  versionLabel: 'Version',
  readingTimeSuffix: 'min read',
  publishedLabel: 'Published',
  reviewedLabel: 'Last Clinically Reviewed',
  authorScopeLabel: 'Author & Scope',
  sourceLedgerHeading: 'Primary Source & Governance Ledger',
  primaryPaperLabel: 'Primary Case Literature',
  journalLabel: 'Journal & Identifiers',
  licenseLabel: 'Reconstruction License',
  photoAuditLabel: 'Zero Copied Journal Photos',
  dignityAuditLabel: 'Patient Dignity & De-Identification Audit',
  passedLabel: 'Verified',
  evidenceLedgerHeading: 'Complete Evidence & Epistemic Ledger',
  evidenceLedgerSubtitle:
    'Every clinical assertion in this issue is classified by epistemic status and anchored to primary records.',
  errataHeading: 'Public Errata & Version Log',
  noErrata: 'No clinical or factual corrections issued for this version.',
  acts: [
    { id: 'act-1', shortLabel: 'Act I', label: 'Act I: Narrative' },
    { id: 'act-2', shortLabel: 'Act II', label: 'Act II: Clinical Reasoning' },
    { id: 'act-3', shortLabel: 'Act III', label: 'Act III: Pathophysiology' },
    { id: 'act-4', shortLabel: 'Act IV', label: 'Act IV: 7 Days Later' },
  ],
  pacingRangeLabel: '12–18 min pacing',
  footerDisclaimerTitle: 'Medical & Educational Disclaimer',
  footerDisclaimerBody:
    'THE IMPOSSIBLE CASE is an educational medical documentary publication grounded in peer-reviewed literature. It does not constitute medical advice, diagnosis, or treatment, nor does it establish a clinician-patient relationship. Clinical decisions must always be guided by direct patient evaluation and current institutional protocols.',
  supportPublication: 'Support the Publication (Zero Paywall)',
  errataArchiveLink: 'Public Errata Log',
  rssLink: 'RSS Feed',
  notFoundHeading: 'Case Not Found in Archive',
  notFoundBody:
    'The requested dossier could not be located in our indexed clinical records. It may have moved, or the citation path may be incomplete.',
  returnArchive: 'Return to Issue Archive',
};

const FR_STRINGS: UiStrings = {
  siteName: 'THE IMPOSSIBLE CASE',
  tagline: 'Documentaire Médical Sourcé & Raisonnement Clinique Actif',
  navArchive: 'Archives',
  navErrata: 'Errata',
  navRss: 'RSS',
  switchLangLabel: 'EN',
  switchLangHref: '/',
  clinicallyReviewed: 'Relu cliniquement',
  pendingReviewBanner: 'Brouillon — En attente de révision clinique',
  pendingReviewNote:
    "Cette édition n'a pas encore fait l'objet d'une relecture clinique indépendante par un spécialiste.",
  issueLabel: 'Numéro',
  versionLabel: 'Version',
  readingTimeSuffix: 'min de lecture',
  publishedLabel: 'Publié le',
  reviewedLabel: 'Dernière révision clinique',
  authorScopeLabel: 'Auteur & Périmètre',
  sourceLedgerHeading: 'Registre des Sources & Gouvernance',
  primaryPaperLabel: 'Littérature Primaire',
  journalLabel: 'Revue & Identifiants',
  licenseLabel: 'Licence de reconstruction',
  photoAuditLabel: 'Zéro photo copiée de revue',
  dignityAuditLabel: 'Audit de dignité & désidentification',
  passedLabel: 'Vérifié',
  evidenceLedgerHeading: 'Registre Complet des Preuves',
  evidenceLedgerSubtitle:
    'Chaque affirmation clinique de ce numéro est classée selon son statut épistémique et rattachée aux sources primaires.',
  errataHeading: 'Journal Public des Errata & Versions',
  noErrata: 'Aucune correction factuelle ou clinique émise pour cette version.',
  acts: [
    { id: 'act-1', shortLabel: 'Acte I', label: 'Acte I : Récit' },
    { id: 'act-2', shortLabel: 'Acte II', label: 'Acte II : Raisonnement' },
    { id: 'act-3', shortLabel: 'Acte III', label: 'Acte III : Physiopathologie' },
    { id: 'act-4', shortLabel: 'Acte IV', label: 'Acte IV : 7 jours plus tard' },
  ],
  pacingRangeLabel: 'Rythme 12–18 min',
  footerDisclaimerTitle: 'Avertissement Médical & Éducatif',
  footerDisclaimerBody:
    "THE IMPOSSIBLE CASE est une publication documentaire médicale à visée éducative fondée sur la littérature scientifique. Elle ne constitue ni un avis médical, ni un diagnostic, ni une prescription, et n'établit aucune relation soignant-patient.",
  supportPublication: 'Soutenir la publication (sans paywall)',
  errataArchiveLink: 'Journal des Errata',
  rssLink: 'Flux RSS',
  notFoundHeading: 'Dossier introuvable dans les archives',
  notFoundBody:
    "Le dossier demandé ne figure pas dans nos archives indexées. L'adresse est peut-être incomplète ou archivée sous un autre intitulé.",
  returnArchive: 'Retour aux archives',
};

export function getUiStrings(lang: Language): UiStrings {
  return lang === 'fr' ? FR_STRINGS : EN_STRINGS;
}

export interface ClassificationMeta {
  labelEn: string;
  labelFr: string;
  factTypeEn: string;
  factTypeFr: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
}

export const CLASSIFICATION_META: Record<EvidenceClassification, ClassificationMeta> = {
  documented: {
    labelEn: 'Documented',
    labelFr: 'Documenté',
    factTypeEn: 'Chart-Documented Fact',
    factTypeFr: 'Fait documenté au dossier',
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-900',
    borderClass: 'border-emerald-700/40',
  },
  established_physiology: {
    labelEn: 'Established Physiology',
    labelFr: 'Physiologie établie',
    factTypeEn: 'Established Pathophysiology',
    factTypeFr: 'Physiopathologie établie',
    bgClass: 'bg-sky-50',
    textClass: 'text-sky-950',
    borderClass: 'border-sky-800/40',
  },
  interpretation: {
    labelEn: 'Interpretation',
    labelFr: 'Interprétation',
    factTypeEn: 'Author Clinical Inference',
    factTypeFr: "Inférence clinique de l'auteur",
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-950',
    borderClass: 'border-amber-700/45',
  },
  unknown: {
    labelEn: 'Unknown',
    labelFr: 'Inconnu',
    factTypeEn: 'Unrecorded / Unmeasured Gap',
    factTypeFr: 'Donnée absente / non mesurée',
    bgClass: 'bg-stone-100',
    textClass: 'text-stone-800',
    borderClass: 'border-stone-500/45',
  },
  simulation: {
    labelEn: 'Simulation',
    labelFr: 'Simulation',
    factTypeEn: 'Quantitative Model Output',
    factTypeFr: 'Sortie de modèle quantitatif',
    bgClass: 'bg-rose-50',
    textClass: 'text-rose-950',
    borderClass: 'border-rose-800/40',
  },
};
