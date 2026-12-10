/**
 * Site-wide configuration.
 *
 * Launch checklist (from the website brief):
 * - Replace the placeholder policy links below with the final, approved destinations.
 * - Add the approved Terms of Use and support destinations before the website goes live.
 * - App Store, Google Play and web app buttons are intentionally NOT shown. Add them only
 *   once each destination is public and approved for launch.
 * - Do not add pricing, Boost, supported countries, verification or push-delivery claims
 *   until release confirmation.
 */
export const site = {
  company: "Vava Infotech Private Limited",
  year: 2026,
  links: {
    privacy: "#privacy-policy", // TODO: final Privacy Policy URL
    childSafety: "#child-safety-standards", // TODO: final Child Safety Standards URL
    deleteAccount: "#delete-account", // TODO: final Delete Account URL
    terms: "#terms-of-use", // TODO: approved Terms of Use URL (required before go-live)
    support: "#support", // TODO: approved support destination (required before go-live)
  },
};

export type ChapterId =
  | "hero"
  | "maya"
  | "draft"
  | "everyone"
  | "how"
  | "discover"
  | "nearby"
  | "chat"
  | "safety"
  | "personalise"
  | "outro";

export interface ChapterMeta {
  id: ChapterId;
  /** Background shader colours: base, mid, glow. */
  palette: [string, string, string];
  /** Accent colour used for highlights, buttons and the HUD. */
  accent: string;
}

/*
 * Light CMYK theme: each chapter is a soft wash of process cyan, magenta or yellow (or a blend),
 * with a deep ink of the same family as its accent so emphasis stays readable on the light ground.
 */
export const CHAPTERS: ChapterMeta[] = [
  { id: "hero", palette: ["#fdf7f3", "#ffd3e8", "#8fdcff"], accent: "#e0007a" }, // magenta + cyan
  { id: "maya", palette: ["#f8f5ff", "#e4d8ff", "#ffb8df"], accent: "#7b3ff2" }, // violet (C+M)
  { id: "draft", palette: ["#f2faff", "#c4ecff", "#e0d2ff"], accent: "#0086c3" }, // cyan
  { id: "everyone", palette: ["#fffaf0", "#ffeeaa", "#ffc0e0"], accent: "#d6007a" }, // yellow + magenta
  { id: "how", palette: ["#f1fcfa", "#c2f1e8", "#fff09a"], accent: "#00907c" }, // cyan-green + yellow
  { id: "discover", palette: ["#fff5f8", "#ffcadf", "#ffe58f"], accent: "#e0004f" }, // magenta + yellow
  { id: "nearby", palette: ["#f0f8ff", "#c0e6ff", "#bff3df"], accent: "#0072c6" }, // cyan
  { id: "chat", palette: ["#fffbea", "#ffec94", "#ffbf9e"], accent: "#d44f00" }, // yellow + red (M+Y)
  { id: "safety", palette: ["#f1fbf5", "#c4f0d5", "#aee8ff"], accent: "#00924f" }, // green (C+Y)
  { id: "personalise", palette: ["#f6f5ff", "#d9d9ff", "#bdeeff"], accent: "#4c47d6" }, // blue-violet
  { id: "outro", palette: ["#fdf6fa", "#ffcde6", "#fff09a"], accent: "#e0007a" }, // magenta + yellow
];

export const CHAPTER_COUNT = CHAPTERS.length;

export const indexOf = (id: ChapterId) => CHAPTERS.findIndex((c) => c.id === id);

/** Colours for the illustrated demo portraits (no real people or photos are used). */
export const PORTRAITS = {
  a: ["#ff9a76", "#a3306f"],
  b: ["#5fb4ff", "#1e3c8f"],
  c: ["#ffd36e", "#f0766b"],
  d: ["#4fe39a", "#18665a"],
  you: ["#c4b0ff", "#5b3fd1"],
} as const;
export type PortraitKey = keyof typeof PORTRAITS;
