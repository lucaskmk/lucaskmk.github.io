export type Lang = 'en' | 'pt';

// Text written in both site languages
export type Localized = Record<Lang, string>;

export type ProjectArea = 'ai' | 'data' | 'cloud' | 'backend' | 'systems' | 'cyber' | 'hardware' | 'apps';

// Areas shown on the Home and on the project wheel
export type AreaId = ProjectArea;

// Content of the project's own page, at #/projects/<slug>
export interface ProjectPageContent {
  slug: string;
  intro: Localized;
  features: Record<Lang, string[]>;
  note?: Localized;
  built: Record<Lang, string[]>;
  // Files in public/images/<slug>/<lang>/<file>.webp, all 1280x800
  shots: { file: string; caption: Localized }[];
  // The video and the store button stay off the page while these are empty
  videoUrl: string;
  storeUrl: string;
  // The product's own website (a plain link, not a buy button); off while empty
  siteUrl?: string;
}

export interface Project {
  page?: ProjectPageContent;
  title: Localized;
  description: Localized;
  // First area is the main one; a project shows up in every area it lists
  areas: ProjectArea[];
  // Languages and technologies
  tags: string[];
  date?: string;
  repoUrl?: string;
  demoUrl?: string;
  liveUrl?: string;
  // One URL for both languages, or one per language
  reportUrl?: string | Localized;
  // Short bullets for "Featured Projects" on the Home; projects with highlights are the featured ones
  highlights?: Record<Lang, string[]>;
}

export interface Certificate {
  id: number;
  // Official certificate name, shown as-is in both languages
  title: string;
  description: Localized;
  image: string;
  url: string;
  category: 'Cybersecurity' | 'AI' | 'Programming' | 'Cloud' | 'Data';
  badge?: boolean;
  // Lighter copy of `image` for the card; the lightbox keeps the original
  thumb?: string;
  // Image of the full certificate for the lightbox, when `url` is not an image (e.g. a PDF)
  fullImage?: string;
}

export interface ResumeContent {
  profile: string;
  education: { school: string; detail: string }[];
  international: { location: string; detail: string }[];
  languages: { name: string; level: string }[];
  // `visible` is how many items show before the "show more" arrow (default 6);
  // `hiddenOnDesktop` is how many of the last items stay behind the arrow on desktop, where the card
  // sits beside the profile (0 shows the whole group); without it, desktop shows 3 more than `visible`
  skills: { category: string; items: string[]; visible?: number; hiddenOnDesktop?: number }[];
}
