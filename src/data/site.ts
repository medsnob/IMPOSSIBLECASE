export const SITE_ORIGIN = 'https://www.readimpossiblecase.com';
export const INSTAGRAM_URL = 'https://www.instagram.com/readimpossiblecase/';
export const CONTACT_EMAIL = 'hello@readimpossiblecase.com';

export const AUTHOR = {
  name: 'Mohamed Hamadi',
  citationName: 'Hamadi M.',
  bibtexName: 'Hamadi, Mohamed',
  linkedin: 'https://www.linkedin.com/in/mhamadi0/',
  personId: `${SITE_ORIGIN}/mohamed-hamadi/#person`,
  profileEn: '/mohamed-hamadi/',
  profileFr: '/fr/mohamed-hamadi/',
  affiliationEn:
    'Medical student, Faculty of Medicine, Pharmacy and Dentistry of Fès (FMPDF), Morocco',
  affiliationFr:
    'Étudiant en médecine, Faculté de Médecine, de Pharmacie et de Médecine Dentaire de Fès (FMPDF), Maroc',
  affiliationShortEn: 'Faculty of Medicine, Pharmacy and Dentistry of Fès (FMPDF)',
  affiliationShortFr:
    'Faculté de Médecine, de Pharmacie et de Médecine Dentaire de Fès (FMPDF)',
  bylineEn:
    'Interactive edition by Mohamed Hamadi — Medical student, Faculty of Medicine, Pharmacy and Dentistry of Fès (FMPDF), Morocco. Adapted from published peer-reviewed case reports.',
  bylineFr:
    'Édition interactive par Mohamed Hamadi — Étudiant en médecine, Faculté de Médecine, de Pharmacie et de Médecine Dentaire de Fès (FMPDF), Maroc. Adapté de cas cliniques publiés dans des revues à comité de lecture.',
} as const;

export const PUBLISHER = {
  name: 'The Impossible Case',
  url: SITE_ORIGIN,
  logo: `${SITE_ORIGIN}/IC_Obsidian.png`,
} as const;

const PLACEHOLDER_USERNAMES = new Set([
  '',
  'placeholder',
  'your-username',
  'yourusername',
  'username',
  'example',
  'changeme',
  'test',
  'todo',
  'none',
]);

export const BUTTONDOWN_USERNAME = (
  import.meta.env.PUBLIC_BUTTONDOWN_USERNAME ?? 'impossiblecase'
).trim();

export function getButtondownAction(
  username: string = BUTTONDOWN_USERNAME
): string | null {
  const normalized = username.trim().toLowerCase();
  if (!normalized || PLACEHOLDER_USERNAMES.has(normalized)) {
    return null;
  }
  if (!/^[a-z0-9][a-z0-9_-]*$/i.test(normalized)) {
    return null;
  }
  return `https://buttondown.com/api/emails/embed-subscribe/${encodeURIComponent(normalized)}`;
}
