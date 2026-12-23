export type Localized = { ja: string; en: string };

export type Profile = {
  name: Localized;
  title: Localized;
  intro: Localized;
  bio: Localized;
  location: Localized;
  email: string;
  showEmail: boolean;
  phone: string;
  showPhone: boolean;
  phoneIsSample: boolean;
  githubUrl: string;
  linkedinUrl: string;
  showResume: boolean;
};

export type ProjectPicture = { src: string; width: number; height: number; alt: Localized };

export type Project = {
  slug: string;
  year: string;
  title: Localized;
  summary: Localized;
  problem: Localized;
  approach: Localized;
  learned: Localized;
  liveUrl: string;
  repoUrl: string;
  codePrivate: boolean;
  featured: boolean;
  technologies: string[];
  images: ProjectPicture[];
};

export const technologyCategories = ["FRONTEND", "BACKEND", "DATA", "TOOL"] as const;
export type TechnologyCategory = (typeof technologyCategories)[number];

export type Technology = { name: string; category: TechnologyCategory; learning: boolean };

export const careerKinds = ["WORK", "EDUCATION", "CERTIFICATE"] as const;
export type CareerKind = (typeof careerKinds)[number];

export type CareerEntry = {
  kind: CareerKind;
  /** "2023" or "2023-06"; empty when the date is not stated. */
  start: string;
  end: string;
  current: boolean;
  title: Localized;
  description: Localized;
};
