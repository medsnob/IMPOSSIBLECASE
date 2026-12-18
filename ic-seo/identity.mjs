// One public identity across both editions. Edit only verified public facts.
export const origin = 'https://www.readimpossiblecase.com';
export const brand = 'The Impossible Case';
export const name = 'Mohamed Hamadi';
export const linkedin = 'https://www.linkedin.com/in/mhamadi0/';
export const personId = origin + '/mohamed-hamadi/#person';
export const home = lang => lang === 'fr' ? '/fr/' : '/';
export const profile = lang => home(lang) + 'mohamed-hamadi/';
export const languages = ['en','fr'];
export const copy = {
  en: {
    siteTitle: 'The Impossible Case — Medical Stories by Mohamed Hamadi',
    siteDescription: 'Mohamed Hamadi, a medical student in Fès, Morocco, adapts peer-reviewed case reports into interactive stories. Read them in English or French.',
    profileTitle: 'Mohamed Hamadi — Medical Student in Fès | The Impossible Case',
    profileDescription: 'Mohamed Hamadi is a medical student in Fès, Morocco, and creator of The Impossible Case. Read his interactive medical stories in English and French.',
    role: 'Medical student',
    school: 'Faculty of Medicine, Pharmacy and Dentistry of Fès',
    editorialTitle: 'Editorial standards and authorship | The Impossible Case',
    stories: [
      {id:'002', slug:'bullet-with-no-exit', title:'The bullet with no exit.', hook:'One entry wound. No exit. Where would you look next?'},
      {id:'001', slug:'wide-awake', title:'Wide awake.', hook:'Two monitors suggest the same lethal rhythm. Both patients are awake.'}
    ]
  },
  fr: {
    siteTitle: 'The Impossible Case — Récits médicaux de Mohamed Hamadi',
    siteDescription: 'Mohamed Hamadi, étudiant en médecine à Fès, adapte des cas cliniques publiés en récits interactifs à lire en français et en anglais.',
    profileTitle: 'Mohamed Hamadi — Étudiant en médecine à Fès | The Impossible Case',
    profileDescription: 'Mohamed Hamadi, étudiant en médecine à Fès, au Maroc, a créé The Impossible Case. Découvrez ses récits médicaux interactifs en français et en anglais.',
    role: 'Étudiant en médecine',
    school: 'Faculté de médecine, de pharmacie et de médecine dentaire de Fès',
    editorialTitle: 'Charte éditoriale et auteur | The Impossible Case',
    stories: [
      {id:'002', slug:'la-balle-sans-sortie', title:'La balle sans sortie.', hook:'Un orifice d’entrée. Aucune sortie. Où chercheriez-vous la balle ?'},
      {id:'001', slug:'wide-awake', title:'Les yeux ouverts.', hook:'Deux moniteurs affichent le même rythme mortel. Les deux patients sont éveillés.'}
    ]
  }
};
export function person(lang) {
  const c = copy[lang];
  return {
    '@type':'Person', '@id':personId, name, url:origin + profile(lang),
    sameAs:[linkedin], jobTitle:c.role,
    affiliation:{'@type':'EducationalOrganization',name:c.school}
  };
}
export function graph(lang) {
  const c = copy[lang];
  const url = origin + profile(lang);
  const homeUrl = origin + home(lang);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': url + '#profile',
        name: c.profileTitle,
        description: c.profileDescription,
        url,
        inLanguage: lang,
        mainEntity: person(lang),
        isPartOf: { '@type': 'WebSite', '@id': origin + '/#website', name: brand, url: origin + '/' },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': url + '#breadcrumb',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: lang === 'fr' ? 'Accueil' : 'Home',
            item: homeUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name,
            item: url,
          },
        ],
      },
    ],
  };
}
export const jsonLd = payload => JSON.stringify(payload).replaceAll('<','\\u003c');
