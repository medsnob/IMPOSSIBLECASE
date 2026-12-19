export type IssueStatus = 'published' | 'upcoming' | 'draft';

export type ProvenanceNoteType = 'reported' | 'derived' | 'discrepancy';

export type ChangelogKind = 'editorial' | 'clinical' | 'citation';

export type SourceRole = 'case' | 'review' | 'guideline' | 'anatomy';

export interface PrimarySource {
  isPrimaryCase?: boolean;
  role?: SourceRole;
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
  dateLabelEn?: string;
  dateLabelFr?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  pmid?: string;
  pmcid?: string;
  license?: string;
  licenseUrl?: string;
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
  sectionFr?: string;
  type: ProvenanceNoteType;
  claim: string;
  claimFr?: string;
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
    updatedAt: '2026-12-19',
    readTimeMinutes: 3,
    version: '1.2.0',
    en: {
      title: 'Wide Awake',
      subtitle: 'The tracing suggested VF. He was wide awake.',
      summary:
        'Two monitors suggested ventricular fibrillation. Both patients were awake. Would you make the same call twice?',
      primarySources: [
        {
          isPrimaryCase: true,
          role: 'case',
          citationText: 'Abdelghani et al., Heart Views (2021), Case 1, pp. 134–135',
          citation:
            'Abdelghani et al., Case 1, pp. 134–135: shivering artifact mimicking ventricular fibrillation during acute MI care, two shocks delivered, awake responsive patient on reassessment, and resolution after lead adjustment and warming with blankets (individual contribution of each cannot be separated).',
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
          role: 'case',
          citationText:
            'Zernikow et al., JACC: Case Reports (2026), Fig. 1, Visual Summary, Fig. 2 & Hospital Course (pp. 2–4)',
          citation:
            'Zernikow et al.: home single-lead tracing suggesting VF (Fig. 1), admission 12-lead polymorphic VT at 220/min most evident in V1–V2 alongside native sinus rhythm in a heterotopic heart transplant recipient with severe native LV dysfunction (Visual Summary & In-Hospital Management, pp. 2–3), post-conversion ECG (Fig. 2), and in-hospital donor VT progressing to documented VF 20 days later with failed external defibrillation, urgent ICD implantation, amiodarone, and stable discharge (Hospital Course, p. 4).',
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
          role: 'guideline',
          citationText:
            'Kligfield et al., J Am Coll Cardiol (2007), AHA/ACCF/HRS ECG Standardization Part I, pp. 1109–1127',
          citation:
            'Kligfield et al.: for accurate routine measurements in adults, the diagnostic ECG standard specifies an upper frequency limit of at least 150 Hz; a 40 Hz cutoff can lessen noise but makes amplitude measurements unreliable for diagnostic classification.',
          journal: 'J Am Coll Cardiol',
          year: 2007,
          doi: '10.1016/j.jacc.2007.01.024',
          pmid: '17349896',
          url: 'https://pubmed.ncbi.nlm.nih.gov/17349896/',
        },
        {
          isPrimaryCase: false,
          role: 'guideline',
          citationText: 'American Heart Association (2025), Part 7: Adult Basic Life Support',
          citation:
            'AHA 2025 Adult BLS: recognition of cardiac arrest by health care professionals (assessing breathing and a pulse check for no more than 10 seconds in an unresponsive adult with absent or abnormal breathing, followed by prompt CPR and defibrillation).',
          journal: 'AHA CPR & ECC Guidelines',
          year: 2025,
          url: 'https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-basic-life-support',
        },
        {
          isPrimaryCase: false,
          role: 'guideline',
          citationText: 'American Heart Association (2025), Part 9: Adult Advanced Life Support',
          citation:
            'AHA 2025 Adult ALS: immediate unsynchronized shock (defibrillation) is recommended for VF and sustained polymorphic VT in adults, kept distinct from the historical 2000 report’s electrical cardioversion.',
          journal: 'AHA CPR & ECC Guidelines',
          year: 2025,
          url: 'https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support',
        },
        {
          isPrimaryCase: false,
          role: 'anatomy',
          citationText: 'NCBI Bookshelf · StatPearls (NBK549803)',
          citation:
            'ECG Fundamentals: standard precordial electrode placement (V1–V2 at the 4th intercostal space sternal borders, V3 midway between V2 and V4, V4–V6 aligned horizontally at the 5th left intercostal space).',
          journal: 'StatPearls Publishing',
          year: 2023,
          url: 'https://www.ncbi.nlm.nih.gov/books/NBK549803/',
        },
      ],
    },
    fr: {
      title: 'Les yeux ouverts',
      subtitle: 'Le tracé évoquait une FV. Il était bien éveillé.',
      summary:
        'Deux moniteurs évoquaient une fibrillation ventriculaire. Les deux patients étaient éveillés. Feriez-vous deux fois le même choix\u00A0?',
      primarySources: [
        {
          isPrimaryCase: true,
          role: 'case',
          citationText: 'Abdelghani et al., Heart Views (2021), Cas 1, p. 134–135',
          citation:
            'Abdelghani et al., Cas 1, p. 134–135\u00A0: artéfact de frissons imitant une fibrillation ventriculaire lors d’un infarctus aigu, deux chocs délivrés, patient conscient et réactif à la réévaluation, et disparition du tracé après ajustement des électrodes et réchauffement avec des couvertures (sans pouvoir isoler la part respective de chaque geste).',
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
          role: 'case',
          citationText:
            'Zernikow et al., JACC: Case Reports (2026), Fig. 1, Visual Summary, Fig. 2 & Hospital Course (p. 2–4)',
          citation:
            'Zernikow et al.\u00A0: tracé monocanal à domicile évoquant une FV (Fig. 1), ECG 12 dérivations à l’admission montrant une TV polymorphe à 220/min surtout visible en V1–V2 avec rythme sinusal natif chez un greffé cardiaque hétérotopique présentant une dysfonction sévère du VG natif (Visual Summary & In-Hospital Management, p. 2–3), ECG post-conversion (Fig. 2), puis TV du greffon dégénérant en FV documentée 20 jours plus tard au cours de l’hospitalisation avec échec de la défibrillation externe, implantation urgente d’un DAI, amiodarone et sortie stable (Hospital Course, p. 4).',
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
          role: 'guideline',
          citationText:
            'Kligfield et al., J Am Coll Cardiol (2007), AHA/ACCF/HRS ECG Standardization Part I, p. 1109–1127',
          citation:
            'Kligfield et al.\u00A0: pour des mesures fiables chez l’adulte, la norme de l’ECG diagnostique préconise une fréquence de coupure haute d’au moins 150 Hz\u00A0; une coupure à 40 Hz peut réduire le bruit mais rend les mesures d’amplitude impropres à la classification diagnostique.',
          journal: 'J Am Coll Cardiol',
          year: 2007,
          doi: '10.1016/j.jacc.2007.01.024',
          pmid: '17349896',
          url: 'https://pubmed.ncbi.nlm.nih.gov/17349896/',
        },
        {
          isPrimaryCase: false,
          role: 'guideline',
          citationText: 'American Heart Association (2025), Part 7\u00A0: Adult Basic Life Support',
          citation:
            'Recommandations AHA 2025 (Adult BLS)\u00A0: reconnaissance de l’arrêt cardiaque par les professionnels de santé (évaluation de la respiration et contrôle du pouls de 10 secondes au maximum chez un adulte inconscient sans respiration normale, suivis d’une RCP et d’une défibrillation rapides).',
          journal: 'AHA CPR & ECC Guidelines',
          year: 2025,
          url: 'https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-basic-life-support',
        },
        {
          isPrimaryCase: false,
          role: 'guideline',
          citationText: 'American Heart Association (2025), Part 9\u00A0: Adult Advanced Life Support',
          citation:
            'Recommandations AHA 2025 (Adult ALS)\u00A0: choc immédiat non synchronisé (défibrillation) recommandé chez l’adulte en cas de FV ou de TV polymorphe soutenue, distingué de la cardioversion électrique décrite dans le cas historique de 2000.',
          journal: 'AHA CPR & ECC Guidelines',
          year: 2025,
          url: 'https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support',
        },
        {
          isPrimaryCase: false,
          role: 'anatomy',
          citationText: 'NCBI Bookshelf · StatPearls (NBK549803)',
          citation:
            'ECG Fundamentals\u00A0: positionnement standard des électrodes précordiales (V1–V2 au 4e espace intercostal de part et d’autre du sternum, V3 à mi-chemin entre V2 et V4, V4–V6 alignées horizontalement au 5e espace intercostal gauche).',
          journal: 'StatPearls Publishing',
          year: 2023,
          url: 'https://www.ncbi.nlm.nih.gov/books/NBK549803/',
        },
      ],
    },
    provenanceNotes: [
      {
        id: 'WA-01',
        section: 'Case 1 · Bedside Artifact',
        sectionFr: 'Cas 1 · Artéfact au lit du patient',
        type: 'reported',
        claim:
          'Case 1 involved an awake, responsive shivering patient whose ECG mimic led to two shocks before lead adjustment and warming with blankets resolved the tracing.',
        claimFr:
          'Le cas 1 concerne un patient conscient et réactif pris de frissons dont le tracé imitant une FV a entraîné deux chocs avant que l’ajustement des électrodes et le réchauffement avec des couvertures ne fassent disparaître l’artéfact.',
        sourceRef: 'Abdelghani et al., Heart Views (2021), Case 1, pp. 134–135',
        notesEn:
          'Confirmed directly from Case 1 narrative: the bizarre rhythm disappeared upon adjusting the leads and warming the patient with blankets; the paper cannot isolate the individual contribution of each measure.',
        notesFr:
          'Confirmé directement dans le cas 1\u00A0: le tracé anormal a disparu après ajustement des électrodes et réchauffement avec des couvertures\u00A0; l’article ne permet pas de distinguer la part respective de chaque geste.',
      },
      {
        id: 'WA-02',
        section: 'Case 2 · Dual-Rhythm ECG & Native LV',
        sectionFr: 'Cas 2 · ECG à double rythme et VG natif',
        type: 'reported',
        claim:
          'Case 2 showed dual precordial rhythms in a heterotopic transplant recipient (donor polymorphic VT at 220/min most evident in V1–V2, and native sinus rhythm with a weaker VT signal in V3–V6, where limb and V3–V6 patterns were initially interpreted as atrial flutter), despite severe native LV dysfunction on follow-up.',
        claimFr:
          'Le cas 2 montre un double rythme précordial chez un greffé cardiaque hétérotopique (TV polymorphe du greffon à 220/min surtout visible en V1–V2, et rythme sinusal natif avec signal de TV plus discret en V3–V6, les dérivations périphériques et V3–V6 ayant d’abord évoqué un flutter auriculaire), malgré une dysfonction sévère du VG natif.',
        sourceRef: 'Zernikow et al., JACC Case Reports (2026), Visual Summary, In-Hospital Management & Fig. 2 (pp. 2–3)',
        notesEn:
          'Documented in the Visual Summary, In-Hospital Management, and Figure 2 (post-conversion ECG); Figure 1 documents the earlier home single-lead tracing.',
        notesFr:
          'Documenté dans le Visual Summary, la section In-Hospital Management et la Figure 2 (ECG post-conversion)\u00A0; la Figure 1 présente le tracé monocanal réalisé plus tôt à domicile.',
      },
      {
        id: 'WA-03',
        section: 'Case 2 · 20-Day In-Hospital Timeline',
        sectionFr: 'Cas 2 · Chronologie hospitalière à 20 jours',
        type: 'discrepancy',
        claim:
          'Timeline distinction: the home single-lead tracing suggested VF (Fig. 1), the arrival 12-lead ECG captured donor polymorphic VT at 220/min (converted with electrical cardioversion), and 20 days later while still in hospital, sustained donor VT progressed to documented VF, followed by failed external defibrillation, urgent ICD implantation, sinus rhythm on amiodarone, and stable discharge.',
        claimFr:
          'Distinction chronologique\u00A0: le tracé monocanal à domicile évoquait une FV (Fig. 1), l’ECG 12 dérivations à l’admission montrait une TV polymorphe du greffon à 220/min (réduite par cardioversion électrique), puis 20 jours plus tard, toujours hospitalisé, une TV soutenue du greffon a dégénéré en FV documentée, suivie d’un échec de la défibrillation externe, de l’implantation urgente d’un DAI, d’un rythme sinusal sous amiodarone et d’une sortie stable.',
        sourceRef: 'Zernikow et al., JACC Case Reports (2026), Fig. 1 & Hospital Course, pp. 2–4',
        notesEn:
          'Verified against Hospital Course (p. 4): nosocomial pneumonia delayed ICD implantation, and donor VT progressed to VF during the same admission—not after discharge. The paper does not specify an intermediate VF-conversion mechanism between urgent ICD implantation and maintained sinus rhythm on amiodarone.',
        notesFr:
          'Vérifié sur la section Hospital Course (p. 4)\u00A0: une pneumopathie nosocomiale a retardé l’implantation du DAI, et la TV du greffon a évolué en FV durant la même hospitalisation — non après la sortie. L’article ne précise pas de mécanisme intermédiaire de terminaison de la FV entre l’implantation urgente du DAI et le maintien du rythme sinusal sous amiodarone.',
      },
      {
        id: 'WA-04',
        section: 'Interactive Chest Diagram & Lead-Field Physics',
        sectionFr: 'Schéma thoracique interactif et champ des dérivations',
        type: 'derived',
        claim:
          'The interactive anterior chest schematic is an original educational reconstruction grounded in the published right-donor and left-native layout, with standard precordial electrode alignment (V1–V2 at the 4th ICS, V3 midway between V2 and V4, V4–V6 horizontally aligned at the 5th left ICS) and lead-field wording explaining that the surface ECG combined both hearts.',
        claimFr:
          'Le schéma thoracique antérieur interactif est une reconstruction pédagogique originale fondée sur la disposition publiée (greffon à droite, cœur natif à gauche), avec un alignement précordial standard (V1–V2 au 4e EIC, V3 entre V2 et V4, V4–V6 alignées horizontalement au 5e EIC gauche) et une formulation fidèle à la physique des dérivations.',
        sourceRef: 'Zernikow et al., JACC Case Reports (2026), Visual Summary & pp. 2–4 · StatPearls NBK549803',
        notesEn:
          'Zero copied journal tracings or images. The V1/V5 rhythm schematic is conceptual with a shared illustrative time base and cannot be used to measure rate or amplitude.',
        notesFr:
          'Aucun tracé ni aucune image copiés de la revue. Le schéma rythmique V1/V5 est conceptuel, sur une même base de temps illustrative, et ne permet pas de mesurer une fréquence ni une amplitude.',
      },
      {
        id: 'WA-05',
        section: 'Case 1 · ECG Filtering & Diagnostic Bandwidth',
        sectionFr: 'Cas 1 · Filtrage ECG et bande passante diagnostique',
        type: 'reported',
        claim:
          'Shivering can introduce muscle activity into the ECG. For accurate routine measurements in adults, the diagnostic ECG standard specifies an upper frequency limit of at least 150 Hz. A 40 Hz cutoff can lessen noise but makes amplitude measurements unreliable for diagnostic classification.',
        claimFr:
          'Les frissons peuvent parasiter l’ECG. Pour des mesures fiables chez l’adulte, la norme de l’ECG diagnostique préconise une fréquence de coupure haute d’au moins 150 Hz. Une coupure à 40 Hz peut réduire le bruit, mais rend les mesures d’amplitude impropres à la classification diagnostique.',
        sourceRef:
          'Abdelghani et al., Heart Views (2021), Case 1 · Kligfield et al., J Am Coll Cardiol (2007);49(10):1109–1127 · PMID: 17349896',
        notesEn:
          'v1.1.0 audit removed unreferenced sub-band Hz numbers and grounded the 150 Hz vs. 40 Hz filter trade-off strictly in the AHA/ACCF/HRS Part I standardization statement. Follow-up (2026-12-19, v1.1.1): removed a residual "5–15 Hz overlap" phrase from the first interactive ECG schematic note in both EN and FR. v1.2.0 (2026-12-19): replaced "Why the monitor was fooled" and "ALARM CH" labels with "Why one trace can mislead" and "Home ECG · single lead", and aligned Clinical Note 1 with the exact diagnostic amplitude caveat from Kligfield et al.',
        notesFr:
          'La révision v1.1.0 a retiré les bandes de fréquence non sourcées et fondé le compromis 150 Hz vs 40 Hz sur la recommandation AHA/ACCF/HRS (Kligfield et al., JACC 2007). Suivi (2026-12-19, v1.1.1)\u00A0: retrait d’une mention résiduelle («\u00A0chevauchement 5–15 Hz\u00A0») dans la note explicative du premier schéma ECG interactif en EN et FR. v1.2.0 (2026-12-19)\u00A0: remplacement de «\u00A0Pourquoi le moniteur s’est trompé\u00A0» et «\u00A0VOIE ALARME\u00A0» par «\u00A0Pourquoi un tracé peut tromper\u00A0» et «\u00A0ECG à domicile · une dérivation\u00A0», et alignement de la note clinique 1 sur la précision d’amplitude diagnostique de Kligfield et al.',
      },
    ],
    changelog: [
      {
        date: '2026-12-19',
        version: '1.2.0',
        kind: 'clinical',
        noteEn:
          'Corrected Section 04 and timeline to place documented donor VF 20 days later while still in hospital (not after discharge), matching Zernikow et al. Hospital Course (p. 4); replaced "Why the monitor was fooled" and "ALARM CH" with "Why one trace can mislead" and "Home ECG · single lead"; made Gate 1 bedside verification conditional with a non-delay safety footnote; scoped the 10-second pulse check to health care professionals per AHA 2025 BLS and distinguished historical cardioversion from AHA 2025 ALS unsynchronized shock for sustained polymorphic VT; aligned anterior chest V4–V6 electrodes horizontally, fixed Donor + V3–V6 explorer state, replaced proximity wording with lead-field wording, and enforced French électrode/dérivation hygiene.',
        noteFr:
          'Correction de la section 04 et de la chronologie pour situer la FV documentée du greffon 20 jours plus tard pendant l’hospitalisation (et non après la sortie), conformément à Zernikow et al. (Hospital Course, p. 4)\u00A0; remplacement de «\u00A0Pourquoi le moniteur s’est trompé\u00A0» et «\u00A0VOIE ALARME\u00A0» par «\u00A0Pourquoi un tracé peut tromper\u00A0» et «\u00A0ECG à domicile · une dérivation\u00A0»\u00A0; cadrage conditionnel de l’étape 1 avec note de sécurité anti-retard\u00A0; périmètre du contrôle du pouls (10 s) réservé aux professionnels selon AHA 2025 BLS et distinction entre cardioversion historique et choc non synchronisé AHA 2025 ALS pour une TV polymorphe soutenue\u00A0; alignement horizontal de V4–V6, correction de l’état Greffon + V3–V6, formulation fidèle au champ des dérivations et distinction stricte électrode/dérivation en français.',
      },
      {
        date: '2026-12-19',
        version: '1.1.1',
        kind: 'clinical',
        noteEn:
          'Follow-up to WA-05 (v1.1.0): removed a residual unreferenced "5–15 Hz overlap" phrase from the first interactive ECG schematic explanation in English and French, replacing it with qualitative wording grounded in Abdelghani et al. (2021) and Kligfield et al. (2007).',
        noteFr:
          'Suivi de WA-05 (v1.1.0)\u00A0: retrait d’une mention résiduelle non sourcée («\u00A0chevauchement 5–15 Hz\u00A0») dans la note explicative du premier schéma ECG interactif en anglais et en français, remplacée par une formulation qualitative fondée sur Abdelghani et al. (2021) et Kligfield et al. (2007).',
      },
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
    updatedAt: '2026-12-19',
    readTimeMinutes: 3,
    version: '1.1.0',
    en: {
      title: 'The Bullet With No Exit',
      subtitle:
        'One entry wound in his back. No exit. And on Tuesday’s chest X-ray, no sign of the bullet.',
      summary:
        'The chest X-ray shows a right hemothorax. No bullet. A chest tube drains 400 mL of blood. Where would you look next?',
      primarySources: [
        {
          isPrimaryCase: true,
          role: 'case',
          citationText:
            'Bakir et al., The Cardiothoracic Surgeon (2020), Vol. 28, Art. 5, pp. 1–4, Figs. 1a–e, 2, 3',
          citation:
            'Bakir et al., pp. 1–4, Figs. 1a–e (early imaging), Fig. 2 (late chest finding and extraction), Fig. 3 (proposed path): 39-year-old man struck in the right back by a falling projectile during celebratory gunfire, Monday chest CT (right atrium), Tuesday chest and pelvic radiographs, week-3 CT angiography (adjacent to the iliac arteries and outside the arterial tree, most likely right internal iliac vein), and three-month readmission with pulmonary artery bullet embolism in a branch supplying the left lower lobe, removed via urgent left thoracotomy.',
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
          license: 'CC BY 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
          url: 'https://doi.org/10.1186/s43057-020-0017-5',
        },
        {
          isPrimaryCase: false,
          role: 'review',
          citationText:
            'Russell et al., Trauma Surgery & Acute Care Open (2024), Vol. 9(1), e001390, pp. 1, 8–9',
          citation:
            'Russell et al., pp. 1, 8–9: contextual review of civilian intravascular ballistic embolism cases (covered acute cases and excluded migration after discharge), noting management considerations and that updated imaging can help when retrieval is delayed.',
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
          license: 'CC BY-NC 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-nc/4.0/',
          url: 'https://doi.org/10.1136/tsaco-2024-001390',
        },
        {
          isPrimaryCase: false,
          role: 'anatomy',
          citationText: 'National Heart, Lung, and Blood Institute (NHLBI) · NIH',
          citation:
            'How Blood Flows Through the Heart: normal right-sided venous return into the right atrium, right ventricle, pulmonary trunk, and left/right pulmonary arteries.',
          journal: 'National Institutes of Health',
          year: 2025,
          dateLabelEn: 'Last updated June 25, 2025',
          dateLabelFr: 'Mise à jour le 25 juin 2025',
          url: 'https://www.nhlbi.nih.gov/health/heart/blood-flow',
        },
        {
          isPrimaryCase: false,
          role: 'anatomy',
          citationText: 'NCBI Bookshelf · StatPearls (NBK554574)',
          citation:
            'Anatomy, Abdomen and Pelvis: Veins — iliac venous confluence into the inferior vena cava.',
          journal: 'StatPearls Publishing',
          year: 2023,
          url: 'https://www.ncbi.nlm.nih.gov/books/NBK554574/',
        },
        {
          isPrimaryCase: false,
          role: 'anatomy',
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
        'La radio du thorax montre un hémothorax droit. Aucune trace de la balle. Le drain évacue 400 mL de sang. Où la chercheriez-vous\u00A0?',
      primarySources: [
        {
          isPrimaryCase: true,
          role: 'case',
          citationText:
            'Bakir et al., The Cardiothoracic Surgeon (2020), Vol. 28, Art. 5, p. 1–4, fig. 1a–e, 2, 3',
          citation:
            'Bakir et al., p. 1–4, fig. 1a–e (imagerie initiale), fig. 2 (scanner tardif et extraction), fig. 3 (trajet proposé)\u00A0: homme de 39 ans touché dans le dos à droite par un projectile retombant lors de tirs festifs, scanner thoracique du lundi (oreillette droite), radios du thorax et du bassin du mardi, angioscanner à trois semaines (au contact des artères iliaques, hors de l’arbre artériel, très probablement veine iliaque interne droite) et réadmission à trois mois pour embolie pulmonaire par projectile dans une branche du lobe inférieur gauche, extraite par thoracotomie gauche en urgence.',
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
          license: 'CC BY 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
          url: 'https://doi.org/10.1186/s43057-020-0017-5',
        },
        {
          isPrimaryCase: false,
          role: 'review',
          citationText:
            'Russell et al., Trauma Surgery & Acute Care Open (2024), Vol. 9(1), e001390, p. 1, 8–9',
          citation:
            'Russell et al., p. 1, 8–9\u00A0: revue contextuelle de cas d’embolie balistique intravasculaire civile (portait sur les cas aigus et excluait les migrations après la sortie), précisant les considérations thérapeutiques et l’intérêt d’une imagerie actualisée en cas de délai.',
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
          license: 'CC BY-NC 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-nc/4.0/',
          url: 'https://doi.org/10.1136/tsaco-2024-001390',
        },
        {
          isPrimaryCase: false,
          role: 'anatomy',
          citationText: 'National Heart, Lung, and Blood Institute (NHLBI) · NIH',
          citation:
            'How Blood Flows Through the Heart\u00A0: retour veineux vers l’oreillette droite, ventricule droit, tronc pulmonaire et artères pulmonaires droite et gauche.',
          journal: 'National Institutes of Health',
          year: 2025,
          dateLabelEn: 'Last updated June 25, 2025',
          dateLabelFr: 'Mise à jour le 25 juin 2025',
          url: 'https://www.nhlbi.nih.gov/health/heart/blood-flow',
        },
        {
          isPrimaryCase: false,
          role: 'anatomy',
          citationText: 'NCBI Bookshelf · StatPearls (NBK554574)',
          citation:
            'Anatomy, Abdomen and Pelvis: Veins — confluence iliaque vers la veine cave inférieure.',
          journal: 'StatPearls Publishing',
          year: 2023,
          url: 'https://www.ncbi.nlm.nih.gov/books/NBK554574/',
        },
        {
          isPrimaryCase: false,
          role: 'anatomy',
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
        sectionFr: 'Scène 01 · Traumatisme et chronologie',
        type: 'reported',
        claim:
          'A 39-year-old man was struck by a falling projectile during celebratory gunfire on March 4, 2019 and was transferred the following day (March 5). Monday and Tuesday follow from the calendar; no exact time of day is recorded.',
        claimFr:
          'Un homme de 39 ans a été atteint par un projectile retombant lors de tirs festifs le 4 mars 2019 et transféré le lendemain (5 mars). Lundi et mardi découlent du calendrier\u00A0; aucune heure précise n’est rapportée.',
        sourceRef: 'Bakir et al., The Cardiothoracic Surgeon (2020), p. 1 (abstract), pp. 2 & 4',
        notesEn:
          'Calendar weekdays Monday March 4 and Tuesday March 5 derive directly from the documented 4 March 2019 injury date and next-day transfer.',
        notesFr:
          'Les jours lundi 4 mars et mardi 5 mars découlent du calendrier à partir de la date de blessure documentée (4 mars 2019) et du transfert le lendemain.',
      },
      {
        id: 'BNE-02',
        section: 'Scene 01 · Receiving Hospital',
        sectionFr: 'Scène 01 · Hôpital receveur',
        type: 'reported',
        claim:
          'Original CT images and report were unavailable on arrival at the teaching hospital. The patient had mild dyspnea, BP 95/55 mmHg, pulse 110/min, oxygen saturation rising from 91% to 96% on mask oxygen, a 4 cm right posterior chest wound, 400 mL drained from a right hemothorax, and a pelvic X-ray projecting the bullet over the right pelvis.',
        claimFr:
          'Ni les images du scanner initial ni le compte rendu n’étaient disponibles à l’arrivée à l’hôpital d’enseignement. Le patient présentait une dyspnée légère, une tension de 95/55 mmHg, un pouls à 110/min, une SpO2 passant de 91 % à 96 % sous masque, une plaie dorsale droite de 4 cm, un hémothorax droit drainé à 400 mL et une radiographie projetant la balle sur la moitié droite du bassin.',
        sourceRef: 'Bakir et al. (2020), p. 2, Case presentation & Fig. 1a–b',
        notesEn:
          'Presenting vitals, 400 mL chest-tube output, and separate chest and pelvic X-rays are grounded directly in Case presentation and Fig. 1a–b.',
        notesFr:
          'Les constantes d’arrivée, les 400 mL drainés et les clichés distincts du thorax et du bassin proviennent directement de la présentation du cas et des fig. 1a–b.',
      },
      {
        id: 'BNE-03',
        section: 'Scene 02 · Initial CT Reviewed Later',
        sectionFr: 'Scène 02 · Scanner initial relu après transfert',
        type: 'reported',
        claim:
          'Monday’s CT placed the bullet in the right atrium with a moderate right hemothorax and small pericardial effusion. Spontaneous sealing of an atrial entry wound and gravity-opposed retrograde venous migration are framed as hypotheses; neither sealing, bullet velocity, posture, nor migration timing was observed.',
        claimFr:
          'Le scanner de lundi montrait la balle dans l’oreillette droite avec un hémothorax droit modéré et un petit épanchement péricardique. La fermeture spontanée d’une plaie auriculaire et le modèle hémodynamique rétrograde (gravité vs flux veineux) sont présentés comme hypothèses\u00A0; ni la fermeture, ni la vitesse, ni la posture, ni le moment de la migration n’ont été observés.',
        sourceRef: 'Bakir et al. (2020), pp. 2–4, Fig. 1c–d & Discussion',
        notesEn:
          'Spontaneous sealing remains explicitly conditional across Scene 02 and the Scene 05 finale, and gravity vs. venous flow is labeled as a conceptual hemodynamic model.',
        notesFr:
          'La fermeture spontanée demeure explicitement conditionnelle dans la scène 02 comme dans le final de la scène 05, et le mécanisme gravité vs flux veineux est étiqueté comme modèle hémodynamique conceptuel.',
      },
      {
        id: 'BNE-04',
        section: 'Scene 03 · Exact Pelvic Site',
        sectionFr: 'Scène 03 · Localisation pelvienne précise',
        type: 'discrepancy',
        claim:
          'Tuesday’s pelvic radiograph localized the bullet only to the right hemipelvis, abdominal Doppler failed to locate it, and week-3 CT angiography placed it adjacent to the iliac arteries and outside the arterial tree—qualified in body text and Fig. 1e as "most likely" in the right internal iliac vein (despite stronger abstract wording).',
        claimFr:
          'La radiographie pelvienne de mardi situait seulement la balle dans l’hémibassin droit, l’écho-Doppler abdominal ne l’a pas retrouvée et l’angioscanner à trois semaines la plaçait au contact des artères iliaques, hors de l’arbre artériel — qualifiée dans le texte et la fig. 1e comme «\u00A0très probablement\u00A0» dans la veine iliaque interne droite (malgré un résumé plus affirmatif).',
        sourceRef: 'Bakir et al. (2020), p. 1 (abstract), pp. 2–3 & Fig. 1e',
        notesEn:
          'The open ring and bilingual text preserve the detailed body/Fig. 1e qualification ("most likely in the right internal iliac vein") because the day-after X-ray alone could not confirm an intravascular location.',
        notesFr:
          'Le cercle ouvert et les textes français et anglais conservent la réserve du texte détaillé et de la fig. 1e («\u00A0très probablement dans la veine iliaque interne droite\u00A0»), le cliché du lendemain seul ne prouvant pas le siège intravasculaire.',
      },
      {
        id: 'BNE-05',
        section: 'Scene 03 · Decision & Review Scope',
        sectionFr: 'Scène 03 · Décision et périmètre de la revue',
        type: 'reported',
        claim:
          'Drainage ceased and the chest tube was removed after five days. At week three there was no evidence of vascular occlusion and no symptoms; catheter retrieval was unavailable locally, the team recommended open surgery, and the patient declined surgery and left hospital with the bullet. Russell et al. (2024) covered acute cases and excluded migration after discharge.',
        claimFr:
          'Le drainage a cessé et le drain a été retiré au bout de cinq jours. À trois semaines, il n’existait aucun signe d’occlusion vasculaire ni symptôme\u00A0; l’extraction par cathéter n’était pas disponible localement, l’équipe a recommandé une chirurgie ouverte et le patient l’a refusée avant de quitter l’hôpital avec la balle. La revue de Russell et al. (2024) portait sur les cas aigus et excluait les migrations après la sortie.',
        sourceRef:
          'Bakir et al. (2020), pp. 1, 3–4 (CC BY 4.0) · Russell et al. (2024), Methods & p. 8 (CC BY-NC 4.0)',
        notesEn:
          'Uses "no evidence of vascular occlusion" rather than ruling out partial obstruction, frames observation as an unscored discussion option only, and explicitly states the acute-only scope of Russell et al. (2024).',
        notesFr:
          'Emploie «\u00A0aucun signe d’occlusion vasculaire\u00A0» sans exclure une obstruction partielle, présente la surveillance comme option de discussion sans score et précise le périmètre limité aux cas aigus de Russell et al. (2024).',
      },
      {
        id: 'BNE-06',
        section: 'Scene 04 · Readmission & Bullet Embolism',
        sectionFr: 'Scène 04 · Réadmission et embolie par projectile',
        type: 'reported',
        claim:
          'Three months later, he returned with sudden dyspnea, chest pain, and sweating, worsening over time, with tachycardia and normal blood pressure. Repeat chest CT showed a pulmonary artery bullet embolism in a pulmonary artery branch supplying the left lower lobe; no exact migration date or trigger is recorded.',
        claimFr:
          'Trois mois plus tard, il consulte pour une dyspnée brutale, une douleur thoracique et des sueurs d’aggravation progressive, avec tachycardie et tension normale. Le scanner thoracique montre une embolie pulmonaire par projectile dans une branche artérielle pulmonaire du lobe inférieur gauche\u00A0; la date exacte et le déclencheur de la migration ne sont pas documentés.',
        sourceRef: 'Bakir et al. (2020), pp. 1, 3 & Fig. 2a',
        notesEn:
          'Separates CT localization (pulmonary artery branch supplying the left lower lobe) from intraoperative localization (basal branch) and uses "pulmonary artery bullet embolism" / «\u00A0embolie pulmonaire par projectile\u00A0» to avoid confusion with thromboembolism.',
        notesFr:
          'Distingue la localisation scanographique (branche artérielle pulmonaire du lobe inférieur gauche) de la localisation opératoire (branche basale) et emploie «\u00A0embolie pulmonaire par projectile\u00A0» pour éviter toute confusion avec une embolie cruorique.',
      },
      {
        id: 'BNE-07',
        section: 'Scene 05 · Extraction & Outcome',
        sectionFr: 'Scène 05 · Extraction et évolution',
        type: 'reported',
        claim:
          'Emergency left thoracotomy extracted a .36-caliber bullet from a basal branch of the left pulmonary artery. The patient left hospital four days after surgery and remained stable at two-month follow-up, with no unsourced metric conversion or cartridge brand.',
        claimFr:
          'Une thoracotomie gauche en urgence a permis d’extraire une balle de calibre .36 d’une branche basale de l’artère pulmonaire gauche. Le patient a quitté l’hôpital quatre jours après l’intervention et son état était stable à deux mois, sans conversion métrique ni marque non sourcées.',
        sourceRef: 'Bakir et al. (2020), p. 3 & Fig. 2b',
        notesEn:
          'Preserves ".36-caliber", "leaves hospital", and "stable at two-month follow-up" strictly without extrapolating beyond the published report.',
        notesFr:
          'Conserve strictement «\u00A0calibre .36\u00A0», «\u00A0quitte l’hôpital\u00A0» et «\u00A0état stable à deux mois\u00A0» sans extrapolation au-delà du compte rendu publié.',
      },
      {
        id: 'BNE-08',
        section: 'Scene 05 · Route & Evidence Trail',
        sectionFr: 'Scène 05 · Trajet reconstitué et preuves',
        type: 'derived',
        claim:
          'Both intravascular movements—retrograde (right atrium → IVC → right common iliac vein → probably right internal iliac vein) and antegrade (right iliac venous system → IVC → right atrium → right ventricle → pulmonary trunk → left pulmonary artery → basal branch supplying the left lower lobe, with no left ventricular transit or shunt)—are inferred reconstructions from serial imaging. No witnessed transit, posture, or trigger was recorded.',
        claimFr:
          'Les deux déplacements intravasculaires — rétrograde (oreillette droite → VCI → veine iliaque commune droite → probablement veine iliaque interne droite) puis antérograde (système veineux iliaque droit → VCI → oreillette droite → ventricule droit → tronc pulmonaire → artère pulmonaire gauche → branche basale du lobe inférieur gauche, sans passage ventriculaire gauche ni shunt) — sont reconstitués à partir de l’imagerie sériée. Ni transit observé, ni posture, ni déclencheur n’ont été documentés.',
        sourceRef:
          'Bakir et al. (2020), p. 4, Fig. 3 & Conclusions · Russell et al. (2024), p. 8 · NHLBI (2025) & StatPearls [NBK554574, NBK482353]',
        notesEn:
          'The Scene 5 toggle separates observed imaging sites (including Tuesday’s pelvic film alongside Monday CT, week-3 CTA, and 3-month CT, with an open probable pelvic ring) from dashed reconstructed transit arrows in standard radiological orientation.',
        notesFr:
          'L’interrupteur de la scène 5 sépare les sites observés (incluant la radio pelvienne de mardi aux côtés du scanner de lundi, de l’angioscanner à 3 semaines et du scanner à 3 mois, avec cercle ouvert pelvien probable) des flèches pointillées du trajet reconstitué en orientation radiologique standard.',
      },
    ],
    changelog: [
      {
        date: '2026-12-19',
        version: '1.1.0',
        kind: 'citation',
        noteEn:
          'Clarification to v1.0.0 attribution: split licences explicitly between Bakir et al. (2020), the underlying clinical case report (CC BY 4.0), and Russell et al. (2024), the contextual review (CC BY-NC 4.0; covered acute cases and excluded migration after discharge). Updated NHLBI reference date to "Last updated June 25, 2025".',
        noteFr:
          'Précision sur l’attribution v1.0.0\u00A0: séparation explicite des licences entre Bakir et al. (2020), cas clinique original (CC BY 4.0), et Russell et al. (2024), revue contextuelle (CC BY-NC 4.0\u00A0; cas aigus uniquement, migrations après la sortie exclues). Date NHLBI actualisée («\u00A0Mise à jour le 25 juin 2025\u00A0»).',
      },
      {
        date: '2026-12-19',
        version: '1.1.0',
        kind: 'clinical',
        noteEn:
          'Replaced "chest X-ray is empty" with accurate right hemothorax summary across cards, metadata, and share copy; replaced Scene 02 one-vein shortcut with iliac veins + IVC anatomy (reserving directional wording for post-choice feedback) and labeled gravity vs. flow as a conceptual hemodynamic model; updated Scene 03 to "no evidence of vascular occlusion" and "leaves hospital"; refined Scene 04/05 radiological vs. surgical pulmonary localization, bullet-embolism terminology, ".36-caliber" wording, and Evidence-only SVG ARIA inclusion of Tuesday’s pelvic radiograph.',
        noteFr:
          'Remplacement de «\u00A0la radio du thorax est vide\u00A0» par la mention exacte de l’hémothorax droit sur les cartes, métadonnées et textes de partage\u00A0; remplacement du raccourci veineux en scène 02 par les veines iliaques et la VCI (sens du flux réservé au retour après choix) et étiquetage du modèle gravité vs flux comme modèle hémodynamique conceptuel\u00A0; mise à jour en scène 03 («\u00A0hôpital d’enseignement\u00A0», «\u00A0aucun signe d’occlusion vasculaire\u00A0», «\u00A0quitte l’hôpital\u00A0»)\u00A0; précision en scènes 04–05 sur la localisation artérielle pulmonaire, «\u00A0embolie pulmonaire par projectile\u00A0», «\u00A0calibre .36\u00A0» et intégration du cliché pelvien de mardi dans la description ARIA du mode Preuves.',
      },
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
