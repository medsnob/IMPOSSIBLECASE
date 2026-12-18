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
        'Two monitors suggested ventricular fibrillation. Both patients were awake. Would you make the same call twice?',
      primarySources: [
        {
          citationText: 'Abdelghani et al., Heart Views (2021), Case 1, pp. 134–135',
          citation:
            'Abdelghani et al., Case 1, pp. 134–135: shivering artifact mimicking ventricular fibrillation, two shocks delivered, awake response, and resolution after lead adjustment and warming blankets.',
          journal: 'Heart Views',
          year: 2021,
          doi: '10.4103/HEARTVIEWS.HEARTVIEWS_221_20',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8445133/',
        },
        {
          citationText:
            'Zernikow et al., JACC Case Reports (2026), Figure 1, Visual Summary & pp. 2–4',
          citation:
            'Zernikow et al.: home single-lead ECG tracing suggesting VF (Figure 1), arrival 12-lead ECG and heterotopic transplant anatomy with severe native LV dysfunction (Visual Summary & pp. 2–4), documented donor VF 20 days later, and discharge.',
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
        'Deux moniteurs évoquaient une fibrillation ventriculaire. Les deux patients étaient éveillés. Feriez-vous deux fois le même choix\u00A0?',
      primarySources: [
        {
          citationText: 'Abdelghani et al., Heart Views (2021), Cas 1, p. 134–135',
          citation:
            'Abdelghani et al., Cas 1, p. 134–135\u00A0: artéfact de frissons imitant une fibrillation ventriculaire, deux chocs délivrés, patient conscient et disparition du tracé après ajustement des électrodes et réchauffement.',
          journal: 'Heart Views',
          year: 2021,
          doi: '10.4103/HEARTVIEWS.HEARTVIEWS_221_20',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8445133/',
        },
        {
          citationText:
            'Zernikow et al., JACC Case Reports (2026), Figure 1, Visual Summary & p. 2–4',
          citation:
            'Zernikow et al.\u00A0: tracé monocanal à domicile évoquant une FV (Figure 1), ECG 12 dérivations à l’arrivée et anatomie de greffe hétérotopique avec dysfonction sévère du VG natif (Visual Summary & p. 2–4), FV documentée du greffon 20 jours plus tard et sortie.',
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
        section: 'Case 2 · Dual-Rhythm ECG & Native LV',
        type: 'reported',
        claim:
          'Case 2 showed dual precordial rhythms in a heterotopic transplant recipient (donor polymorphic VT at 220/min under V1–V2 and native sinus rhythm under V3–V6), even though follow-up examinations had documented severe dysfunction of his native left ventricle.',
        sourceRef: 'Zernikow et al., JACC Case Reports (2026), Visual Summary & pp. 2–4',
        notesEn:
          'Figure 1 documents the home single-lead ECG trace; the arrival 12-lead localization and severe native LV dysfunction are documented in pp. 2–4 and the Visual Summary.',
        notesFr:
          'La Figure 1 présente le tracé monocanal réalisé à domicile\u00A0; la localisation sur 12 dérivations et la dysfonction sévère du VG natif figurent aux p. 2–4 et dans le Visual Summary.',
      },
      {
        id: 'WA-03',
        section: 'Case 2 · 20-Day Timeline',
        type: 'discrepancy',
        claim:
          'Timeline distinction: the home single-lead monitor suggested VF, arrival 12-lead ECG captured donor polymorphic VT at 220/min, and documented donor VF occurred 20 days later before discharge.',
        sourceRef: 'Zernikow et al., JACC Case Reports (2026), Figure 1 & pp. 2–4',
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
          'The interactive anterior chest schematic is an original educational reconstruction grounded in the published right-donor (V1–V2) and left-native (V3–V6) anatomical layout.',
        sourceRef: 'Zernikow et al., JACC Case Reports (2026), Visual Summary & pp. 2–4',
        notesEn:
          'Zero copied journal images. Figure 1 in Zernikow et al. shows the home single-lead ECG; chest anatomy is reconstructed independently from the Visual Summary and case text.',
        notesFr:
          'Aucune image copiée de la revue. La Figure 1 de Zernikow et al. montre l’ECG monocanal à domicile\u00A0; l’anatomie thoracique est reconstruite à partir du Visual Summary et du texte publié.',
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
