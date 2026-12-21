export type Lang = 'en' | 'fr';

export const origin = 'https://www.readimpossiblecase.com';

export const paths = {
  en: {
    index: '/false-signals/',
    entry: '/false-signals/the-85-percent-ceiling/',
  },
  fr: {
    index: '/fr/faux-signaux/',
    entry: '/fr/faux-signaux/le-plafond-85/',
  },
} as const;

export interface FalseSignalsRef {
  readonly authors: string;
  readonly title: string;
  readonly journal: string;
  readonly doi: string;
  readonly fullText?: string;
}

export const refs: readonly FalseSignalsRef[] = [
  {
    authors: 'Chan ED, Chan MM, Chan MM.',
    title: 'Pulse oximetry: understanding its basic principles facilitates appreciation of its limitations.',
    journal: 'Respir Med. 2013;107(6):789–799.',
    doi: '10.1016/j.rmed.2013.02.004',
  },
  {
    authors: 'Zijlstra WG, Buursma A, Meeuwsen-van der Roest WP.',
    title: 'Absorption spectra of human fetal and adult oxyhemoglobin, de-oxyhemoglobin, carboxyhemoglobin, and methemoglobin.',
    journal: 'Clin Chem. 1991;37(9):1633–1638.',
    doi: '10.1093/clinchem/37.9.1633',
  },
  {
    authors: 'Barker SJ, Tremper KK, Hyatt J.',
    title: 'Effects of methemoglobinemia on pulse oximetry and mixed venous oximetry.',
    journal: 'Anesthesiology. 1989;70(1):112–117.',
    doi: '10.1097/00000542-198901000-00021',
  },
  {
    authors: 'Haymond S, Cariappa R, Eby CS, Scott MG.',
    title: 'Laboratory assessment of oxygenation in methemoglobinemia.',
    journal: 'Clin Chem. 2005;51(2):434–444.',
    doi: '10.1373/clinchem.2004.035154',
  },
  {
    authors: 'Iolascon A, Bianchi P, Andolfo I, et al.',
    title: 'Recommendations for diagnosis and treatment of methemoglobinemia.',
    journal: 'Am J Hematol. 2021;96(12):1666–1678.',
    doi: '10.1002/ajh.26340',
  },
  {
    authors: 'Mir WAY, Shrestha DB, Reddy VK, Gaire S, Verda L.',
    title: 'A Case Report of Acute Transient Encephalopathy Following a Trans-esophageal Echocardiography.',
    journal: 'Cureus. 2021;13(10):e18580.',
    doi: '10.7759/cureus.18580',
    fullText: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8572029/',
  },
];

export const falseSignalsChangelog = [
  {
    date: '2026-12-19',
    kind: 'clinical' as const,
    noteEn:
      'Replaced the opener with the case reported by Mir et al. (2021). Clarified the independent model, the 70% caution and how displayed differences are rounded.',
    noteFr:
      'La vignette reprend le cas publié par Mir et al. (2021). Les limites du modèle indépendant, l’avertissement à 70\u00A0% et l’arrondi des écarts ont été précisés.',
  },
] as const;

export const editions = {
  en: {
    part: 'False Signals',
    type: 'Pulse oximetry',
    title: 'The 85% Ceiling',
    intro:
      'We trust the monitor because it measures what we cannot see. But what happens when the measurement itself becomes the diagnostic trap?',
    hook: 'Can you halve the fraction of hemoglobin carrying oxygen without changing the reading?',
    opener:
      'Minutes after a transesophageal echocardiogram, a 73-year-old man turns blue and becomes confused. His SpO₂ is 76% on room air. With intermittent bag ventilation and 100% oxygen, it rises to 85%. His arterial blood gas shows a PaO₂ of 185 mmHg.',
    openerQuestion: 'How can those two numbers coexist?',
    desc: 'A pulse oximeter reads 85%. The blood gas shows a PaO₂ of 185 mmHg. Explore the two light signals behind a single number.',
    subline: 'When the diagnostic trap is built into the monitor itself.',
    short: 'Inspect the signal →',
    scenario: ['Baseline', 'Test mixture', 'Low sO₂'] as const,
    paragraphs: [
      [
        'With every heartbeat, arterial blood volume in the fingertip changes. A conventional two-wavelength pulse oximeter divides the pulse amplitude by the steady signal at each wavelength. It divides the red result by the infrared result. That leaves one number, R.',
        [1],
      ],
      [
        'With just oxyhemoglobin and deoxyhemoglobin, knowing one fraction tells you the other. The probe uses a calibration curve to estimate functional saturation. Add a third form, methemoglobin (MetHb), and different mixtures can give the same R.',
        [1, 4],
      ],
      [
        'When iron in a heme group changes from Fe²⁺ to Fe³⁺, that site can no longer bind oxygen. In this model, MetHb contributes equally to both signals. As its share rises at a fixed functional saturation, R tends toward 1. At R = 1, the display reads 85%. The surprise is that the reading can approach that “ceiling” from either side.',
        [2],
      ],
      [
        'Look at the test mixture. All the hemoglobin still able to bind oxygen is saturated. Functional saturation is 100%. But MetHb makes up 38% of the total. The fraction of all hemoglobin carrying oxygen, FO₂Hb, is only 62%. The probe reads 88%.',
        [4],
      ],
      [
        'Now hold MetHb at 50% and lower functional saturation from 100% to 60%. The display falls from 87% to 81%. FO₂Hb falls from 50% to 30%.',
        [],
      ],
    ] as [string, number[]][],
    bedside: [
      [
        'His arterial blood was chocolate brown. Methemoglobin accounted for 70% of his hemoglobin. His throat had been sprayed with benzocaine before the procedure. Within 15 minutes of receiving methylene blue, his cyanosis and confusion began to ease.',
        [6],
      ],
      [
        'His PaO₂ of 185 mmHg reflected the partial pressure of oxygen dissolved in arterial plasma. The probe estimated 85% from a light ratio altered by MetHb. A high PaO₂ can coexist with a severe loss of oxygen-carrying capacity. Persistent cyanosis despite oxygen warrants urgent assessment. If you suspect methemoglobinemia, request blood co-oximetry to measure MetHb. SpO₂ alone cannot establish the diagnosis or its severity.',
        [4, 5],
      ],
    ] as [string, number[]][],
    refTypes: [
      'Principles · Review',
      'Human spectra · Laboratory study',
      'Probe behavior · Animal experiment',
      'Oxygenation measures · Clinical cases',
      'Diagnosis · Expert recommendations',
      'Opening vignette · Published case report',
    ] as const,
  },
  fr: {
    part: 'Faux Signaux',
    type: 'Oxymétrie de pouls',
    title: 'Le plafond des 85\u00A0%',
    intro:
      'Nous faisons confiance au moniteur parce qu’il mesure ce qui nous échappe. Mais que se passe-t-il lorsque la mesure elle-même devient le piège diagnostique\u00A0?',
    hook: 'Peut-on diviser par deux la fraction d’hémoglobine oxygénée sans que la valeur affichée ne bouge\u00A0?',
    opener:
      'Quelques minutes après une échocardiographie transœsophagienne, un homme de 73 ans devient cyanosé et confus. Sa SpO₂ est de 76\u00A0% à l’air ambiant. Sous ventilation intermittente au ballon avec de l’oxygène à 100\u00A0%, elle remonte à 85\u00A0%. La gazométrie artérielle indique une PaO₂ de 185\u00A0mmHg.',
    openerQuestion: 'Comment ces deux valeurs peuvent-elles coexister\u00A0?',
    desc: 'L’oxymètre affiche 85\u00A0%. La PaO₂ est de 185\u00A0mmHg. Explorez les deux signaux lumineux à l’origine d’un seul chiffre.',
    subline: 'Quand le piège diagnostique est inscrit dans le moniteur lui-même.',
    short: 'Inspecter le signal →',
    scenario: ['Départ', 'Mélange test', 'sO₂ basse'] as const,
    paragraphs: [
      [
        'À chaque battement, le volume de sang artériel varie au bout du doigt. À chacune de ses deux longueurs d’onde, l’oxymètre de pouls classique rapporte l’amplitude du signal pulsatile à sa composante continue. Il divise le résultat obtenu dans le rouge par celui obtenu dans l’infrarouge. Il reste un seul nombre, R.',
        [1],
      ],
      [
        'Avec seulement deux formes, l’oxyhémoglobine et la désoxyhémoglobine, connaître une fraction suffit pour déduire l’autre. L’oxymètre estime la saturation fonctionnelle grâce à une courbe d’étalonnage. Ajoutez une troisième forme, la méthémoglobine (MetHb), et plusieurs mélanges peuvent donner le même rapport R.',
        [1, 4],
      ],
      [
        'Quand le fer d’un hème passe de Fe²⁺ à Fe³⁺, ce site ne peut plus fixer l’oxygène. Dans ce modèle, la MetHb contribue autant aux deux signaux. À saturation fonctionnelle constante, plus sa proportion augmente, plus R tend vers 1. À R = 1, l’écran affiche 85\u00A0%. La surprise, c’est qu’on peut se rapprocher de ce «\u00A0plafond\u00A0» en montant comme en descendant.',
        [2],
      ],
      [
        'Prenez le mélange test. Toute l’hémoglobine encore capable de fixer l’oxygène est saturée. La saturation fonctionnelle est de 100\u00A0%. Mais la MetHb représente 38\u00A0% du total. L’oxyhémoglobine ne représente donc que 62\u00A0% de l’hémoglobine totale. C’est la FO₂Hb. L’oxymètre affiche 88\u00A0%.',
        [4],
      ],
      [
        'Fixez maintenant la MetHb à 50\u00A0% et abaissez la saturation fonctionnelle de 100 à 60\u00A0%. L’écran passe de 87 à 81\u00A0%. La FO₂Hb passe de 50 à 30\u00A0%.',
        [],
      ],
    ] as [string, number[]][],
    bedside: [
      [
        'Le sang artériel était brun chocolat. La méthémoglobine représentait 70\u00A0% de son hémoglobine. Avant l’examen, le patient avait reçu une pulvérisation de benzocaïne dans la gorge. Dans les quinze minutes suivant l’administration de bleu de méthylène, la cyanose et la confusion ont commencé à régresser.',
        [6],
      ],
      [
        'La PaO₂ de 185\u00A0mmHg correspondait à la pression partielle de l’oxygène dissous dans le plasma artériel. L’oxymètre affichait 85\u00A0% à partir d’un rapport de signaux modifié par la MetHb. La PaO₂ peut rester élevée alors que la capacité du sang à transporter l’oxygène chute. Une cyanose persistante malgré l’oxygène impose une évaluation urgente. En cas de suspicion de méthémoglobinémie, demandez une co-oxymétrie sanguine pour mesurer la MetHb. La SpO₂ seule ne permet ni de poser le diagnostic ni d’en évaluer la gravité.',
        [4, 5],
      ],
    ] as [string, number[]][],
    refTypes: [
      'Principes · Revue',
      'Spectres humains · Étude de laboratoire',
      'Oxymètres · Expérience animale',
      'Mesures de l’oxygénation · Cas cliniques',
      'Diagnostic · Recommandations d’experts',
      'Vignette d’ouverture · Cas clinique publié',
    ] as const,
  },
} as const;
