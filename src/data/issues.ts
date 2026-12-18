export type IssueStatus = 'published' | 'upcoming' | 'draft';

export type ProvenanceNoteType = 'reported' | 'derived' | 'discrepancy';

export type ChangelogKind = 'editorial' | 'clinical' | 'citation';

export interface PrimarySource {
  isPrimaryCase?: boolean;
  citation: string;
  citationText?: string;
  title?: string;
  authorsPlain?: string;
  authorsAma?: string;
  authorsBibtex?: string;
  bibtexKey?: string;
  journal: string;
  amaJournal?: string;
  year: number;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  pmid?: string;
  pmcid?: string;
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
    updatedAt: '2026-12-18',
    readTimeMinutes: 3,
    version: '1.1.0',
    en: {
      title: 'Wide Awake',
      subtitle:
        'The monitor suggested ventricular fibrillation. The patient was looking right back at them.',
      summary:
        'Two monitors suggested ventricular fibrillation. Both patients were awake. Would you make the same call twice?',
      primarySources: [
        {
          isPrimaryCase: true,
          citationText: 'Abdelghani et al., Heart Views (2021), Case 1, pp. 134–136',
          citation:
            'Abdelghani et al., Case 1, pp. 134–135: shivering artifact mimicking ventricular fibrillation, two shocks delivered, awake response, and resolution after lead adjustment and warming blankets.',
          title:
            'Electrocardiogram Artifact in Catheterization Laboratory Setting Mimicking Ventricular Fibrillation: Stay Vigilant',
          authorsPlain:
            'Abdelghani MS, Salem AM, Chapra A, Alkindi F',
          authorsAma: 'Abdelghani MS, Salem AM, Chapra A, Alkindi F',
          authorsBibtex:
            'Abdelghani, Mohamed Salah and Salem, Ahmad M. and Chapra, Ammar and Alkindi, Fahd',
          bibtexKey: 'abdelghani2021artifact',
          journal: 'Heart Views',
          amaJournal: 'Heart Views',
          year: 2021,
          volume: '22',
          issue: '2',
          pages: '134–136',
          doi: '10.4103/HEARTVIEWS.HEARTVIEWS_221_20',
          pmcid: 'PMC8445133',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8445133/',
        },
        {
          isPrimaryCase: true,
          citationText:
            'Zernikow et al., JACC: Case Reports (2026), Figure 1, Visual Summary & In-hospital Management (pp. 2–4)',
          citation:
            'Zernikow et al.: home single-lead ECG tracing suggesting VF (Figure 1), arrival 12-lead ECG and heterotopic transplant anatomy with severe native LV dysfunction (Visual Summary & In-hospital Management, pp. 2–4), documented donor VF 20 days later, and discharge.',
          title:
            'Ventricular Fibrillation Without Hemodynamic Deterioration: An Electrocardiographic Paradox Explained by Heterotopic Heart Transplantation',
          authorsPlain:
            'Zernikow J, Hintz I, Spethmann S, Gröschel J, Dagres N, Schoenrath F, Hindricks G, Knosalla C, Koehler F, Haverkamp W',
          authorsAma: 'Zernikow J, Hintz I, Spethmann S, et al',
          authorsBibtex:
            'Zernikow, Jasmin and Hintz, Isabella and Spethmann, Sebastian and Gr{\\"o}schel, Jan and Dagres, Nikolaos and Schoenrath, Felix and Hindricks, Gerhard and Knosalla, Christoph and Koehler, Friedrich and Haverkamp, Wilhelm',
          bibtexKey: 'zernikow2026heterotopic',
          journal: 'JACC: Case Reports',
          amaJournal: 'JACC Case Rep',
          year: 2026,
          volume: '31',
          issue: '20',
          pages: '107732',
          doi: '10.1016/j.jaccas.2026.107732',
          pmcid: 'PMC13198136',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13198136/',
        },
        {
          isPrimaryCase: false,
          citationText:
            'Kligfield et al., J Am Coll Cardiol (2007), AHA/ACCF/HRS ECG Standardization Part I, pp. 1109–1127',
          citation:
            'Kligfield et al.: adult diagnostic ECG high-frequency filter cutoff (>=150 Hz required to preserve rapid QRS deflections and R-wave amplitudes; aggressive 40 Hz filtering attenuates EMG/muscle tremor only by distorting QRS morphology).',
          journal: 'J Am Coll Cardiol',
          year: 2007,
          doi: '10.1016/j.jacc.2007.01.024',
          pmid: '17349896',
          url: 'https://pubmed.ncbi.nlm.nih.gov/17349896/',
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
          isPrimaryCase: true,
          citationText: 'Abdelghani et al., Heart Views (2021), Cas 1, p. 134–136',
          citation:
            'Abdelghani et al., Cas 1, p. 134–135\u00A0: artéfact de frissons imitant une fibrillation ventriculaire, deux chocs délivrés, patient conscient et disparition du tracé après ajustement des électrodes et réchauffement.',
          title:
            'Electrocardiogram Artifact in Catheterization Laboratory Setting Mimicking Ventricular Fibrillation: Stay Vigilant',
          authorsPlain:
            'Abdelghani MS, Salem AM, Chapra A, Alkindi F',
          authorsAma: 'Abdelghani MS, Salem AM, Chapra A, Alkindi F',
          authorsBibtex:
            'Abdelghani, Mohamed Salah and Salem, Ahmad M. and Chapra, Ammar and Alkindi, Fahd',
          bibtexKey: 'abdelghani2021artifact',
          journal: 'Heart Views',
          amaJournal: 'Heart Views',
          year: 2021,
          volume: '22',
          issue: '2',
          pages: '134–136',
          doi: '10.4103/HEARTVIEWS.HEARTVIEWS_221_20',
          pmcid: 'PMC8445133',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8445133/',
        },
        {
          isPrimaryCase: true,
          citationText:
            'Zernikow et al., JACC: Case Reports (2026), Figure 1, Visual Summary & In-hospital Management (p. 2–4)',
          citation:
            'Zernikow et al.\u00A0: tracé monocanal à domicile évoquant une FV (Figure 1), ECG 12 dérivations à l’arrivée et anatomie de greffe hétérotopique avec dysfonction sévère du VG natif (Visual Summary & In-hospital Management, p. 2–4), FV documentée du greffon 20 jours plus tard et sortie.',
          title:
            'Ventricular Fibrillation Without Hemodynamic Deterioration: An Electrocardiographic Paradox Explained by Heterotopic Heart Transplantation',
          authorsPlain:
            'Zernikow J, Hintz I, Spethmann S, Gröschel J, Dagres N, Schoenrath F, Hindricks G, Knosalla C, Koehler F, Haverkamp W',
          authorsAma: 'Zernikow J, Hintz I, Spethmann S, et al',
          authorsBibtex:
            'Zernikow, Jasmin and Hintz, Isabella and Spethmann, Sebastian and Gr{\\"o}schel, Jan and Dagres, Nikolaos and Schoenrath, Felix and Hindricks, Gerhard and Knosalla, Christoph and Koehler, Friedrich and Haverkamp, Wilhelm',
          bibtexKey: 'zernikow2026heterotopic',
          journal: 'JACC: Case Reports',
          amaJournal: 'JACC Case Rep',
          year: 2026,
          volume: '31',
          issue: '20',
          pages: '107732',
          doi: '10.1016/j.jaccas.2026.107732',
          pmcid: 'PMC13198136',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13198136/',
        },
        {
          isPrimaryCase: false,
          citationText:
            'Kligfield et al., J Am Coll Cardiol (2007), AHA/ACCF/HRS ECG Standardization Part I, p. 1109–1127',
          citation:
            'Kligfield et al.\u00A0: fréquence de coupure haute minimale de 150 Hz requise sur l’ECG diagnostique adulte pour préserver la pente et l’amplitude des QRS\u00A0; un filtrage agressif à 40 Hz atténue le bruit musculaire (EMG) mais déforme le complexe QRS.',
          journal: 'J Am Coll Cardiol',
          year: 2007,
          doi: '10.1016/j.jacc.2007.01.024',
          pmid: '17349896',
          url: 'https://pubmed.ncbi.nlm.nih.gov/17349896/',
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
        sourceRef: 'Zernikow et al., JACC Case Reports (2026), Visual Summary & In-hospital Management',
        notesEn:
          'Documented in the Visual Summary and In-hospital Management section (Figure 1 documents the earlier home single-lead ECG trace).',
        notesFr:
          'Documenté dans le Visual Summary et la section In-hospital Management (la Figure 1 présente le tracé monocanal réalisé plus tôt à domicile).',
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
        section: 'Case 1 · ECG Filtering & Signal Overlap',
        type: 'reported',
        claim:
          'Adult diagnostic ECG standards require a high-frequency filter cutoff of at least 150 Hz to preserve rapid QRS deflections and true R-wave amplitudes. Because skeletal muscle (EMG) tremor overlaps cardiac signal components within that diagnostic passband, lowering the filter aggressively (e.g., to 40 Hz) suppresses noise only at the cost of distorting true QRS morphology.',
        sourceRef:
          'Kligfield et al., J Am Coll Cardiol (2007);49(10):1109–1127 · DOI: 10.1016/j.jacc.2007.01.024 · PMID: 17349896',
        notesEn:
          'v1.1.0 audit removed unreferenced sub-band Hz numbers and grounded the 150 Hz vs. 40 Hz filter trade-off strictly in the AHA/ACCF/HRS Part I standardization statement.',
        notesFr:
          'La révision v1.1.0 a retiré les bandes de fréquence non sourcées et fondé le compromis 150 Hz vs 40 Hz sur la recommandation AHA/ACCF/HRS (Kligfield et al., JACC 2007).',
      },
    ],
    changelog: [
      {
        date: '2026-12-18',
        version: '1.1.0',
        kind: 'citation',
        noteEn:
          'Updated WA-02 to cite Zernikow et al. Visual Summary and In-hospital Management, preserved WA-04 Figure 1 vs. Visual Summary attribution, and revised WA-05 to cite Kligfield et al. (J Am Coll Cardiol, 2007; PMID 17349896) for the 150 Hz vs. 40 Hz ECG filtering trade-off while removing unsupported numeric frequency bands.',
        noteFr:
          'Mise à jour de WA-02 vers le Visual Summary et la section In-hospital Management de Zernikow et al., maintien de la distinction Figure 1 vs Visual Summary dans WA-04, et révision de WA-05 avec Kligfield et al. (J Am Coll Cardiol, 2007\u00A0; PMID 17349896) pour le filtrage ECG 150 Hz vs 40 Hz après retrait des valeurs fréquentielles non sourcées.',
      },
      {
        date: '2026-12-18',
        version: '1.1.0',
        kind: 'clinical',
        noteEn:
          'Removed over-precise "indistinguishable from ventricular fibrillation" and undocumented "unwitnessed collapse" phrasing, retitled Section 04 to "Twenty days later, documented VF." (recognizing arrival polymorphic VT was already a true arrhythmia), and separated earlier home single-lead from hospital 12-lead schematic views temporally.',
        noteFr:
          'Retrait des formulations «\u00A0indiscernable d’une fibrillation ventriculaire\u00A0» et «\u00A0syncope sans témoin\u00A0», titre de la section 04 corrigé en «\u00A0Vingt jours plus tard, une FV documentée.\u00A0» (la TV à l’admission étant déjà une véritable arythmie) et séparation temporelle explicite entre le tracé monocanal à domicile et l’ECG 12 dérivations hospitalier.',
      },
    ],
  },
  {
    number: '002',
    slug: 'bullet-with-no-exit',
    url: '/bullet-with-no-exit/',
    frUrl: '/fr/la-balle-sans-sortie/',
    status: 'published',
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    readTimeMinutes: 3,
    version: '1.0.0',
    en: {
      title: 'The Bullet With No Exit',
      subtitle:
        'One entry wound in his back. No exit. And on Tuesday’s chest X-ray, no sign of the bullet.',
      summary:
        'A bullet hit his back and never came out. A chest tube drains 400 mL of blood, yet the chest X-ray is empty. Where would you look next?',
      primarySources: [
        {
          isPrimaryCase: true,
          citationText:
            'Bakir et al., The Cardiothoracic Surgeon (2020), Vol. 28, Art. 5, pp. 1–4, Figs. 1–3',
          citation:
            'Bakir et al., pp. 1–4, Figs. 1–3: 39-year-old man struck in the right back during celebratory gunfire, Monday chest CT (right atrium), Tuesday chest and pelvic radiographs, week-3 CT angiography (most likely right internal iliac vein), and three-month readmission with left pulmonary artery bullet embolism removed via urgent left thoracotomy.',
          title:
            'Pulmonary bullet embolism following cardiac gunshot wound: case report of a bullet that traversed the heart twice',
          authorsPlain: 'Bakir DA, Othman YN, Taha AY',
          authorsAma: 'Bakir DA, Othman YN, Taha AY',
          authorsBibtex:
            'Bakir, Delan Ahmed and Othman, Yad N. and Taha, Abdulsalam Y.',
          bibtexKey: 'bakir2020pulmonary',
          journal: 'The Cardiothoracic Surgeon',
          amaJournal: 'Cardiothorac Surg',
          year: 2020,
          volume: '28',
          pages: '5',
          doi: '10.1186/s43057-020-0017-5',
          url: 'https://doi.org/10.1186/s43057-020-0017-5',
        },
        {
          isPrimaryCase: true,
          citationText:
            'Russell et al., Trauma Surgery & Acute Care Open (2024), Vol. 9(1), e001390, pp. 1, 8',
          citation:
            'Russell et al., pp. 1, 8: review of civilian intravascular ballistic embolism cases covering management considerations, asymptomatic venous emboli, and pre-retrieval re-imaging.',
          title:
            'Diagnostic and therapeutic considerations in cases of civilian intravascular ballistic embolism: a review of case reports',
          authorsPlain:
            'Russell N, Vieira EJ, Freeman LR, Eastman AL, Khan U, Schluterman HM, Beakes C, Kirkpatrick S, Grant JL',
          authorsAma: 'Russell N, Vieira EJ, Freeman LR, et al',
          authorsBibtex:
            'Russell, Nicole and Vieira, Ethan J. and Freeman, Lexi R. and Eastman, Alexander L. and Khan, Uzer and Schluterman, Haley M. and Beakes, Caroline and Kirkpatrick, Sioned and Grant, Jennifer L.',
          bibtexKey: 'russell2024ballistic',
          journal: 'Trauma Surgery & Acute Care Open',
          amaJournal: 'Trauma Surg Acute Care Open',
          year: 2024,
          volume: '9',
          issue: '1',
          pages: 'e001390',
          doi: '10.1136/tsaco-2024-001390',
          url: 'https://doi.org/10.1136/tsaco-2024-001390',
        },
        {
          isPrimaryCase: false,
          citationText: 'National Heart, Lung, and Blood Institute (NHLBI) · NIH',
          citation:
            'How Blood Flows Through the Heart: normal right-sided venous return into the right atrium, right ventricle, pulmonary trunk, and left/right pulmonary arteries.',
          journal: 'National Institutes of Health',
          year: 2023,
          url: 'https://www.nhlbi.nih.gov/health/heart/blood-flow',
        },
        {
          isPrimaryCase: false,
          citationText: 'NCBI Bookshelf · StatPearls (NBK554574)',
          citation:
            'Anatomy, Abdomen and Pelvis: Veins — iliac venous confluence into the inferior vena cava.',
          journal: 'StatPearls Publishing',
          year: 2023,
          url: 'https://www.ncbi.nlm.nih.gov/books/NBK554574/',
        },
        {
          isPrimaryCase: false,
          citationText: 'NCBI Bookshelf · StatPearls (NBK482353)',
          citation:
            'Anatomy, Abdomen and Pelvis: Inferior Vena Cava — retroperitoneal course from the common iliac veins to the right atrium.',
          journal: 'StatPearls Publishing',
          year: 2023,
          url: 'https://www.ncbi.nlm.nih.gov/books/NBK482353/',
        },
      ],
    },
    fr: {
      title: 'La balle sans sortie',
      subtitle:
        'Un orifice d’entrée dans le dos. Aucune sortie. Et sur la radio du thorax de mardi, aucune trace de la balle.',
      summary:
        'Une balle l’a touché dans le dos sans ressortir. Le drain évacue 400 mL de sang, mais la radio du thorax est vide. Où la chercheriez-vous\u00A0?',
      primarySources: [
        {
          isPrimaryCase: true,
          citationText:
            'Bakir et al., The Cardiothoracic Surgeon (2020), Vol. 28, Art. 5, p. 1–4, fig. 1–3',
          citation:
            'Bakir et al., p. 1–4, fig. 1–3\u00A0: homme de 39 ans touché dans le dos à droite lors de tirs festifs, scanner thoracique du lundi (oreillette droite), radios du thorax et du bassin du mardi, angioscanner à trois semaines (très probablement veine iliaque interne droite) et réadmission à trois mois pour embolie pulmonaire gauche extraite par thoracotomie gauche en urgence.',
          title:
            'Pulmonary bullet embolism following cardiac gunshot wound: case report of a bullet that traversed the heart twice',
          authorsPlain: 'Bakir DA, Othman YN, Taha AY',
          authorsAma: 'Bakir DA, Othman YN, Taha AY',
          authorsBibtex:
            'Bakir, Delan Ahmed and Othman, Yad N. and Taha, Abdulsalam Y.',
          bibtexKey: 'bakir2020pulmonary',
          journal: 'The Cardiothoracic Surgeon',
          amaJournal: 'Cardiothorac Surg',
          year: 2020,
          volume: '28',
          pages: '5',
          doi: '10.1186/s43057-020-0017-5',
          url: 'https://doi.org/10.1186/s43057-020-0017-5',
        },
        {
          isPrimaryCase: true,
          citationText:
            'Russell et al., Trauma Surgery & Acute Care Open (2024), Vol. 9(1), e001390, p. 1, 8',
          citation:
            'Russell et al., p. 1, 8\u00A0: revue de cas d’embolie balistique intravasculaire civile portant sur les choix thérapeutiques, les emboles veineux asymptomatiques et le contrôle radiologique avant extraction.',
          title:
            'Diagnostic and therapeutic considerations in cases of civilian intravascular ballistic embolism: a review of case reports',
          authorsPlain:
            'Russell N, Vieira EJ, Freeman LR, Eastman AL, Khan U, Schluterman HM, Beakes C, Kirkpatrick S, Grant JL',
          authorsAma: 'Russell N, Vieira EJ, Freeman LR, et al',
          authorsBibtex:
            'Russell, Nicole and Vieira, Ethan J. and Freeman, Lexi R. and Eastman, Alexander L. and Khan, Uzer and Schluterman, Haley M. and Beakes, Caroline and Kirkpatrick, Sioned and Grant, Jennifer L.',
          bibtexKey: 'russell2024ballistic',
          journal: 'Trauma Surgery & Acute Care Open',
          amaJournal: 'Trauma Surg Acute Care Open',
          year: 2024,
          volume: '9',
          issue: '1',
          pages: 'e001390',
          doi: '10.1136/tsaco-2024-001390',
          url: 'https://doi.org/10.1136/tsaco-2024-001390',
        },
        {
          isPrimaryCase: false,
          citationText: 'National Heart, Lung, and Blood Institute (NHLBI) · NIH',
          citation:
            'How Blood Flows Through the Heart\u00A0: retour veineux vers l’oreillette droite, ventricule droit, tronc pulmonaire et artères pulmonaires droite et gauche.',
          journal: 'National Institutes of Health',
          year: 2023,
          url: 'https://www.nhlbi.nih.gov/health/heart/blood-flow',
        },
        {
          isPrimaryCase: false,
          citationText: 'NCBI Bookshelf · StatPearls (NBK554574)',
          citation:
            'Anatomy, Abdomen and Pelvis: Veins — confluence iliaque vers la veine cave inférieure.',
          journal: 'StatPearls Publishing',
          year: 2023,
          url: 'https://www.ncbi.nlm.nih.gov/books/NBK554574/',
        },
        {
          isPrimaryCase: false,
          citationText: 'NCBI Bookshelf · StatPearls (NBK482353)',
          citation:
            'Anatomy, Abdomen and Pelvis: Inferior Vena Cava — trajet rétropéritonéal des veines iliaques communes jusqu’à l’oreillette droite.',
          journal: 'StatPearls Publishing',
          year: 2023,
          url: 'https://www.ncbi.nlm.nih.gov/books/NBK482353/',
        },
      ],
    },
    provenanceNotes: [
      {
        id: 'BNE-01',
        section: 'Scene 01 · Injury & Timeline',
        type: 'reported',
        claim:
          'A 39-year-old man sustained a celebratory gunfire injury on March 4, 2019 and was transferred the following day (March 5). Monday and Tuesday follow from the calendar; no exact time of day is recorded.',
        sourceRef: 'Bakir et al., The Cardiothoracic Surgeon (2020), p. 1 (abstract), pp. 2 & 4',
        notesEn:
          'Calendar weekdays Monday March 4 and Tuesday March 5 derive directly from the documented 4 March 2019 injury date and next-day transfer.',
        notesFr:
          'Les jours lundi 4 mars et mardi 5 mars découlent du calendrier à partir de la date de blessure documentée (4 mars 2019) et du transfert le lendemain.',
      },
      {
        id: 'BNE-02',
        section: 'Scene 01 · Receiving Hospital',
        type: 'reported',
        claim:
          'Original CT images and report were unavailable on arrival. The patient had mild dyspnea, BP 95/55 mmHg, pulse 110/min, oxygen saturation rising from 91% to 96% on mask oxygen, a 4 cm right posterior chest wound, 400 mL drained from a right hemothorax, and a pelvic X-ray showing the bullet on the right.',
        sourceRef: 'Bakir et al. (2020), p. 2, Case presentation & Fig. 1a–b',
        notesEn:
          'Presenting vitals, 400 mL chest-tube output, and separate chest and pelvic X-rays are grounded directly in Case presentation and Fig. 1a–b.',
        notesFr:
          'Les constantes d’arrivée, les 400 mL drainés et les clichés distincts du thorax et du bassin proviennent directement de la présentation du cas et des fig. 1a–b.',
      },
      {
        id: 'BNE-03',
        section: 'Scene 02 · Initial CT Reviewed Later',
        type: 'reported',
        claim:
          'Monday’s CT placed the bullet in the right atrium with a moderate right hemothorax and small pericardial effusion. Spontaneous sealing of the atrial wound is the authors’ hypothesis; no wound closure was observed and terminal bullet velocity was not measured.',
        sourceRef: 'Bakir et al. (2020), pp. 2–4, Fig. 1c–d & Discussion',
        notesEn:
          'Both the spontaneous sealing hypothesis and the absence of measured projectile velocity are preserved transparently in Clinical Note 2.',
        notesFr:
          'L’hypothèse d’une fermeture spontanée de la plaie auriculaire et l’absence de mesure de vitesse balistique sont explicitement précisées dans la note clinique 2.',
      },
      {
        id: 'BNE-04',
        section: 'Scene 03 · Exact Pelvic Site',
        type: 'discrepancy',
        claim:
          'Tuesday’s pelvic radiograph localized the bullet only to the right hemipelvis, abdominal Doppler failed to locate it, and week-3 CT angiography placed it outside the iliac arteries—qualified as "most likely" in the right internal iliac vein.',
        sourceRef: 'Bakir et al. (2020), p. 1 (abstract), pp. 2–3 & Fig. 1e',
        notesEn:
          'The open ring and bilingual text preserve the authors’ qualification ("most likely in the right internal iliac vein") because the day-after X-ray alone could not confirm an intravascular location.',
        notesFr:
          'Le cercle ouvert et les textes français et anglais conservent la réserve des auteurs («\u00A0très probablement dans la veine iliaque interne droite\u00A0»), le cliché du lendemain seul ne prouvant pas le siège intravasculaire.',
      },
      {
        id: 'BNE-05',
        section: 'Scene 03 · Decision',
        type: 'reported',
        claim:
          'At week three there was no vascular occlusion or symptom. Endovascular retrieval equipment was unavailable locally; the team recommended open surgery, and the patient declined and went home with the bullet.',
        sourceRef:
          'Bakir et al. (2020), pp. 1, 3–4 · Russell et al. (2024), pp. 1, 8',
        notesEn:
          'Planned observation is framed as an unscored discussion option without inventing a structured outpatient surveillance program or patient motive not documented in the report.',
        notesFr:
          'La surveillance est présentée comme option de discussion sans score, sans inventer de programme de suivi non documenté ni de motif non rapporté.',
      },
      {
        id: 'BNE-06',
        section: 'Scene 04 · Readmission',
        type: 'reported',
        claim:
          'Three months later, he returned with sudden dyspnea, chest pain, and sweating, worsening over time, with tachycardia and normal blood pressure. Repeat chest CT localized the bullet to a left lower lobe pulmonary artery; no exact calendar day or trigger is recorded.',
        sourceRef: 'Bakir et al. (2020), pp. 1, 3 & Fig. 2a',
        notesEn:
          'Symptoms alone could neither localize the projectile nor distinguish it from thromboembolism prior to CT.',
        notesFr:
          'Les symptômes seuls ne permettaient ni de localiser le projectile ni d’écarter une embolie cruorique avant le scanner.',
      },
      {
        id: 'BNE-07',
        section: 'Scene 05 · Extraction & Outcome',
        type: 'reported',
        claim:
          'Emergency left thoracotomy extracted a .36-caliber bullet from a basal branch of the left pulmonary artery. The patient was discharged 4 days post-op and remained stable at 2 months, with no claim of full recovery or specific cartridge brand.',
        sourceRef: 'Bakir et al. (2020), p. 3 & Fig. 2b',
        notesEn:
          'Sticking strictly to "stable at two months" and ".36-caliber bullet" avoids extrapolating beyond the published text.',
        notesFr:
          'Les mentions exactes («\u00A0état stable à deux mois\u00A0», «\u00A0calibre 0,36 pouce\u00A0») évitent toute extrapolation au-delà du compte rendu.',
      },
      {
        id: 'BNE-08',
        section: 'Scene 05 · Route & Takeaway',
        type: 'derived',
        claim:
          'Both intravascular movements (retrograde RA to pelvic veins, then antegrade back through RA and RV into the left pulmonary artery) are inferred reconstructions from serial imaging. No witnessed transit, posture, or cough trigger was recorded.',
        sourceRef:
          'Bakir et al. (2020), p. 4, Fig. 3 & Conclusions · Russell et al. (2024), p. 8 · NHLBI & StatPearls [3–5]',
        notesEn:
          'The Scene 5 toggle explicitly separates observed imaging dots ("What the images show") from dashed reconstructed transit arrows ("Reconstructed route").',
        notesFr:
          'L’interrupteur de la scène 5 sépare explicitement les sites observés («\u00A0Ce que montrent les images\u00A0») des flèches pointillées du trajet reconstitué («\u00A0Trajet reconstitué\u00A0»).',
      },
    ],
    changelog: [
      {
        date: '2026-12-18',
        version: '1.0.0',
        kind: 'editorial',
        noteEn:
          'Initial bilingual release (EN /bullet-with-no-exit/ and FR /fr/la-balle-sans-sortie/) adapted from Bakir et al. (2020) and Russell et al. (2024) under CC BY 4.0, with spoiler-free opening schematics and separated evidence-only vs. reconstructed-route views.',
        noteFr:
          'Publication bilingue initiale (EN /bullet-with-no-exit/ et FR /fr/la-balle-sans-sortie/) adaptée de Bakir et al. (2020) et Russell et al. (2024) sous licence CC BY 4.0, avec couverture sans divulgâchage et bascule entre sites observés et trajet reconstitué.',
      },
    ],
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

export function formatPrimaryCaseCitations(issue: IssueManifest): {
  plain: string;
  ama: string;
  bibtex: string;
} {
  const cases = issue.en.primarySources.filter((s) => s.isPrimaryCase !== false);

  const plain = cases
    .map((s) => {
      const authors = s.authorsPlain || s.citationText || s.journal;
      const title = s.title ? `"${s.title}." ` : '';
      const volIssue = s.volume
        ? `${s.volume}${s.issue ? `(${s.issue})` : ''}${s.pages ? `, ${s.pages}` : ''}`
        : '';
      const doiPart = s.doi ? ` DOI: ${s.doi}` : '';
      return `${authors}. ${title}${s.journal}${volIssue ? `, ${volIssue}` : ''} (${s.year}).${doiPart}`;
    })
    .join('\n\n');

  const ama = cases
    .map((s) => {
      const authors = s.authorsAma || s.authorsPlain || s.journal;
      const title = s.title ? `${s.title}. ` : '';
      const amaJ = s.amaJournal || s.journal;
      const pagesAma = s.pages ? s.pages.replace(/–/g, '-') : '';
      const volIssue = s.volume
        ? `${s.volume}${s.issue ? `(${s.issue})` : ''}${pagesAma ? `:${pagesAma}` : ''}`
        : '';
      const doiPart = s.doi ? ` doi:${s.doi}` : '';
      return `${authors}. ${title}${amaJ}. ${s.year}${volIssue ? `;${volIssue}` : ''}.${doiPart}`;
    })
    .join('\n\n');

  const bibtex = cases
    .map((s, idx) => {
      const key = s.bibtexKey || `case${issue.number}_${idx + 1}`;
      const lines = [`@article{${key},`];
      if (s.authorsBibtex) lines.push(`  author = {${s.authorsBibtex}},`);
      if (s.title) lines.push(`  title = {${s.title}},`);
      lines.push(`  journal = {${s.journal}},`);
      lines.push(`  year = {${s.year}},`);
      if (s.volume) lines.push(`  volume = {${s.volume}},`);
      if (s.issue) lines.push(`  number = {${s.issue}},`);
      if (s.pages) lines.push(`  pages = {${s.pages.replace(/–/g, '--')}},`);
      if (s.doi) lines.push(`  doi = {${s.doi}},`);
      lines.push(`  url = {${s.url}}`);
      lines.push('}');
      return lines.join('\n');
    })
    .join('\n\n');

  return { plain, ama, bibtex };
}
