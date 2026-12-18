export type IssueStatus = 'published' | 'upcoming' | 'draft';

export type ProvenanceNoteType = 'reported' | 'derived' | 'discrepancy';

export type ChangelogKind = 'editorial' | 'clinical' | 'citation';

export interface PrimarySource {
  citation: string;
  citationText?: string;
  journal: string;
  year: number;
  doi?: string;
  pmid?: string;
  url: string;
}

export interface LocalizedIssueMeta {
  title: string;
  subtitle: string;
  summary: string;
  primarySources: PrimarySource[];
}

export interface ProvenanceNote {
  id?: string;
  section?: string;
  type: ProvenanceNoteType;
  claim: string;
  sourceRef: string;
  notesEn?: string;
  notesFr?: string;
}

export interface ChangelogEntry {
  date: string;
  version: string;
  kind: ChangelogKind;
  noteEn: string;
  noteFr: string;
}

export interface IssueManifest {
  number: string;
  slug: string;
  url: string;
  frUrl?: string;
  status: IssueStatus;
  publishedAt: string;
  updatedAt: string;
  readTimeMinutes: number;
  version: string;
  en: LocalizedIssueMeta;
  fr: LocalizedIssueMeta;
  provenanceNotes: ProvenanceNote[];
  changelog: ChangelogEntry[];
}

export const ISSUES: IssueManifest[] = [
  {
    number: '001',
    slug: 'wide-awake',
    url: '/wide-awake/',
    frUrl: '/fr/wide-awake/',
    status: 'published',
    publishedAt: '2026-12-17',
    updatedAt: '2026-12-17',
    readTimeMinutes: 3,
    version: '1.0.0',
    en: {
      title: 'Wide Awake',
      subtitle:
        'The monitor suggested ventricular fibrillation. The patient was looking right back at them.',
      summary:
        'Two conscious patients, two rhythms: shivering artifact versus a heterotopic heart transplant.',
      primarySources: [
        {
          citationText: 'Abdelghani et al., Heart Views (2021), Case 1, pp. 134–135',
          citation:
            'Abdelghani et al., Case 1, pp. 134–135: shivering artifact mimicking ventricular fibrillation (uncontrolled ventricular firing incompatible with perfusion), two shocks, and resolution after lead adjustment and warming blankets.',
          journal: 'Heart Views',
          year: 2021,
          doi: '10.4103/HEARTVIEWS.HEARTVIEWS_221_20',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8445133/',
        },
        {
          citationText:
            'Zernikow et al., JACC Case Reports (2026), Figure 1 & pp. 2–4',
          citation:
            'Zernikow et al., Figure 1 and pp. 2–4: home single-lead tracing suggesting VF, arrival 12-lead ECG in heterotopic transplant (donor polymorphic VT at 220/min, native sinus rhythm sustaining perfusion), documented donor VF 20 days later, and discharge.',
          journal: 'JACC Case Reports',
          year: 2026,
          doi: '10.1016/j.jaccas.2026.107732',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13198136/',
        },
      ],
    },
    fr: {
      title: 'Les yeux ouverts',
      subtitle:
        'Le moniteur évoquait une fibrillation ventriculaire. Le patient, lui, les regardait droit dans les yeux.',
      summary:
        'Deux patients conscients, deux rythmes\u00A0: artéfact de frissons contre greffe cardiaque hétérotopique.',
      primarySources: [
        {
          citationText: 'Abdelghani et al., Heart Views (2021), Cas 1, p. 134–135',
          citation:
            'Abdelghani et al., Cas 1, p. 134–135\u00A0: frissons imitant une fibrillation ventriculaire (activation myocardique désorganisée, incompatible avec une perfusion systémique), deux chocs et disparition du tracé après ajustement des électrodes et réchauffement.',
          journal: 'Heart Views',
          year: 2021,
          doi: '10.4103/HEARTVIEWS.HEARTVIEWS_221_20',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8445133/',
        },
        {
          citationText:
            'Zernikow et al., JACC Case Reports (2026), Figure 1 & p. 2–4',
          citation:
            'Zernikow et al., Figure 1 et p. 2–4\u00A0: tracé à domicile évoquant une FV, ECG 12 dérivations à l’arrivée sur greffe hétérotopique (TV polymorphe du greffon à 220/min, rythme sinusal natif maintenant la perfusion), FV du greffon documentée 20 jours plus tard et sortie.',
          journal: 'JACC Case Reports',
          year: 2026,
          doi: '10.1016/j.jaccas.2026.107732',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13198136/',
        },
      ],
    },
    provenanceNotes: [
      {
        id: 'WA-01',
        section: 'Case 1 · Bedside Artifact',
        type: 'reported',
        claim:
          'Case 1 involved an awake shivering patient whose ECG mimic led to two shocks before lead adjustment and warming blankets resolved the tracing.',
        sourceRef: 'Abdelghani et al., Heart Views (2021), Case 1, pp. 134–135',
        notesEn:
          'Confirmed directly from Case 1 narrative: baseline tremor artifact resolved only after lead repositioning and active warming.',
        notesFr:
          'Confirmé directement dans le cas 1\u00A0: l’artéfact de frissons a disparu après repositionnement des électrodes et réchauffement actif.',
      },
      {
        id: 'WA-02',
        section: 'Case 2 · Dual-Rhythm ECG',
        type: 'reported',
        claim:
          'Case 2 showed dual precordial rhythms in a heterotopic transplant recipient: donor polymorphic VT at 220/min under V1–V2 and native sinus rhythm under V3–V6.',
        sourceRef: 'Zernikow et al., JACC Case Reports (2026), Figure 1 & pp. 2–4',
        notesEn:
          'Precordial lead split reflects right-chest donor heart proximity (V1–V2) versus left-chest native ventricle (V3–V6) sustaining systemic perfusion.',
        notesFr:
          'La séparation précordiale reflète la proximité du greffon en hémithorax droit (V1–V2) face au ventricule natif à gauche (V3–V6) qui assure la perfusion systémique.',
      },
      {
        id: 'WA-03',
        section: 'Case 2 · 20-Day Timeline',
        type: 'discrepancy',
        claim:
          'Timeline distinction: the home single-lead monitor suggested VF, arrival 12-lead ECG captured donor polymorphic VT at 220/min, and documented donor VF occurred 20 days later before discharge.',
        sourceRef: 'Zernikow et al., JACC Case Reports (2026), pp. 2–4',
        notesEn:
          'Kept explicit so readers do not conflate the arrival VT (220/min) with the documented donor VF episode 20 days post-presentation.',
        notesFr:
          'Distinction maintenue pour ne pas confondre la TV à l’admission (220/min) avec l’épisode documenté de FV du greffon 20 jours plus tard.',
      },
      {
        id: 'WA-04',
        section: 'Interactive Chest Diagram',
        type: 'derived',
        claim:
          'The interactive anterior chest schematic is an original educational reconstruction grounded in the published right-donor (V1–V2) and left-native (V3–V6) lead localization.',
        sourceRef: 'Zernikow et al., JACC Case Reports (2026), Figure 1',
        notesEn:
          'Zero copied journal images; vector anatomy and precordial toggle states were authored independently from published descriptions.',
        notesFr:
          'Aucune image copiée de la revue\u00A0; le schéma vectoriel et les états de dérivation ont été reconstruits à partir du texte publié.',
      },
      {
        id: 'WA-05',
        section: 'Case 1 · Signal Physics',
        type: 'derived',
        claim:
          'Shivering / muscle tremor occupies 5–15 Hz inside the P-wave (5–30 Hz) and QRS (10–50 Hz) cardiac bandwidth, explaining why machine filtering cannot isolate tremor cleanly without distorting cardiac signal.',
        sourceRef:
          'Standard ECG signal-bandwidth physics & Case 1 diagnostic context (Heart Views, 2021)',
        notesEn:
          'Comparative bands: respiratory <0.5 Hz, ST 0–5 Hz, T wave 0–10 Hz, AC mains 50/60 Hz, poor contact >100 Hz.',
        notesFr:
          'Bandes de référence\u00A0: dérive respiratoire <0,5 Hz, ST 0–5 Hz, onde T 0–10 Hz, secteur 50/60 Hz, mauvais contact >100 Hz.',
      },
    ],
    changelog: [],
  },
];

export function getPublishedIssues(): IssueManifest[] {
  return ISSUES.filter((issue) => issue.status === 'published').sort((a, b) => {
    const dateDiff =
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    if (dateDiff !== 0) return dateDiff;
    return b.number.localeCompare(a.number);
  });
}

export function getIssuesByStatus(status: IssueStatus): IssueManifest[] {
  return ISSUES.filter((issue) => issue.status === status).sort((a, b) =>
    b.number.localeCompare(a.number)
  );
}
