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
];

export const editions = {
  en: {
    part: 'False Signals',
    type: 'Pulse oximetry',
    title: 'The 85% Ceiling',
    intro:
      'What happens when a bedside instrument meets something it cannot measure? Change one variable at a time and see what the monitor misses.',
    hook: 'Can you halve the fraction of hemoglobin carrying oxygen without changing the reading?',
    desc: 'Explore methemoglobinemia with two live optical traces. Compare a simulated pulse oximeter with blood co-oximetry and see why SpO₂ can drift toward 85%.',
    subline: 'When the diagnostic trap is built into the monitor itself.',
    short: 'Inspect the signal →',
    scenario: ['Room air', 'After benzocaine', 'Severe desaturation'] as const,
    paragraphs: [
      [
        'A finger probe shines red and infrared light through a fingertip. With each beat, a little more arterial blood crosses the light path. The probe divides the pulsating part of each signal by its steady background, then divides the red result by the infrared result. That leaves one number, R.',
        [1],
      ],
      [
        'When oxygenated and deoxygenated hemoglobin are the only two forms present, knowing one fraction tells you the other. A manufacturer can map R to an estimate of functional saturation, SpO₂. Add a third form, methemoglobin (MetHb), and different mixtures can produce the same ratio.',
        [1, 2],
      ],
      [
        'When iron in a heme group is oxidized from Fe²⁺ to Fe³⁺, that site loses its ability to bind oxygen. Here, MetHb contributes equally to both signals. As its share rises, R moves toward 1. The simulated reading approaches 85% from either side. The title’s “ceiling” is a point of convergence. In a classic experiment with five dogs and three pulse oximeters, readings leveled off at 84–86% while the animals breathed pure oxygen. The exact response varies by device.',
        [2, 3],
      ],
      [
        'Try the benzocaine example. All the hemoglobin that can bind oxygen is saturated. That makes functional saturation 100%. But 38 of every 100 sites are unavailable, leaving just 62 oxygenated. Fractional oxyhemoglobin (FO₂Hb) counts all forms in the denominator. The probe reads about 88%, below the first value and above the second.',
        [4],
      ],
      [
        'Now hold MetHb at 50%. Lower functional saturation from 100% to 60%. The display barely moves, from 87% to 81%.',
        [],
      ],
      [
        'Persistent cyanosis or an unexpectedly low SpO₂ despite oxygen warrants urgent assessment. PaO₂ reflects dissolved oxygen in arterial blood and can remain normal or high. A saturation calculated from that pressure can look reassuring. After an oxidant exposure such as benzocaine, consider methemoglobinemia and request blood co-oximetry to measure MetHb using multiple wavelengths. The display alone cannot establish the diagnosis or severity.',
        [4, 5],
      ],
    ] as [string, number[]][],
    refTypes: [
      'Principles · Review',
      'Human spectra · Laboratory study',
      'Probe behavior · Animal experiment',
      'Oxygenation measures · Clinical cases',
      'Diagnosis · Expert recommendations',
    ] as const,
  },
  fr: {
    part: 'Faux Signaux',
    type: 'Oxymétrie de pouls',
    title: 'Le plafond des 85\u00A0%',
    intro:
      'Que se passe-t-il quand un appareil rencontre un phénomène qu’il ne sait pas mesurer\u00A0? Faites varier un paramètre à la fois et observez ce qui échappe au moniteur.',
    hook: 'Peut-on diviser par deux la fraction d’hémoglobine oxygénée sans que la valeur affichée ne bouge\u00A0?',
    desc: 'Explorez la méthémoglobinémie grâce à deux tracés optiques. Comparez l’oxymétrie de pouls à la co-oxymétrie sanguine et découvrez pourquoi la SpO₂ tend vers 85\u00A0%.',
    subline: 'Quand le piège diagnostique est inscrit dans le moniteur lui-même.',
    short: 'Inspecter le signal →',
    scenario: ['Air ambiant', 'Après benzocaïne', 'Désaturation sévère'] as const,
    paragraphs: [
      [
        'Au bout du doigt, deux diodes émettent une lumière rouge et une lumière infrarouge. À chaque battement, un peu plus de sang artériel traverse le faisceau. Pour chaque signal, le capteur divise la composante pulsatile par la composante stable. Il rapporte ensuite le résultat du rouge à celui de l’infrarouge. Il reste un seul nombre, R.',
        [1],
      ],
      [
        'Si le sang ne contient que de l’oxyhémoglobine et de la désoxyhémoglobine, connaître une fraction suffit pour déduire l’autre. Le fabricant peut alors relier R à une estimation de la saturation fonctionnelle, la SpO₂. Avec une troisième forme, la méthémoglobine (MetHb), plusieurs mélanges donnent le même rapport.',
        [1, 2],
      ],
      [
        'Quand le fer de l’hème passe de Fe²⁺ à Fe³⁺, il ne peut plus fixer l’oxygène. Dans ce modèle, la MetHb contribue autant aux deux signaux. Quand sa proportion augmente, R tend vers 1. La SpO₂ se rapproche de 85\u00A0%, par le haut ou par le bas. Le «\u00A0plafond\u00A0» du titre est un point de convergence. Lors d’une expérience menée chez cinq chiens sous oxygène pur, trois oxymètres ont affiché un plateau entre 84 et 86\u00A0%. La réponse exacte dépend de l’appareil.',
        [2, 3],
      ],
      [
        'Prenez l’exemple de la benzocaïne. Tous les sites encore capables de fixer l’oxygène sont occupés. La saturation fonctionnelle atteint donc 100\u00A0%. Mais sur cent sites, 38 sont indisponibles. La fraction d’oxyhémoglobine (FO₂Hb), calculée sur l’ensemble des formes, vaut seulement 62\u00A0%. Le capteur affiche environ 88\u00A0%, entre ces deux valeurs.',
        [4],
      ],
      [
        'Fixez la MetHb à 50\u00A0%. Abaissez la saturation fonctionnelle de 100 à 60\u00A0%. L’écran passe seulement de 87 à 81\u00A0%.',
        [],
      ],
      [
        'Une cyanose persistante ou une SpO₂ anormalement basse malgré l’oxygène impose une évaluation urgente. La PaO₂ reflète l’oxygène dissous dans le sang artériel. Même si elle est normale ou élevée, la saturation calculée à partir de cette pression peut rassurer à tort. Après exposition à un oxydant comme la benzocaïne, évoquez une méthémoglobinémie et demandez une co-oxymétrie sanguine à plusieurs longueurs d’onde pour mesurer la MetHb. La SpO₂ seule ne permet ni de poser le diagnostic ni de juger de sa gravité.',
        [4, 5],
      ],
    ] as [string, number[]][],
    refTypes: [
      'Principes · Revue',
      'Spectres humains · Étude de laboratoire',
      'Oxymètres · Expérience animale',
      'Mesures de l’oxygénation · Cas cliniques',
      'Diagnostic · Recommandations d’experts',
    ] as const,
  },
} as const;
