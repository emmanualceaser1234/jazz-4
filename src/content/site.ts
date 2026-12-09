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

export const CHAPTERS: ChapterMeta[] = [
  { id: "hero", palette: ["#12081a", "#3d1033", "#ff5c8a"], accent: "#ff7aa2" },
  { id: "maya", palette: ["#0a0820", "#2a1670", "#8b5cf6"], accent: "#b69cff" },
  { id: "draft", palette: ["#080b1f", "#18306e", "#4fb8ff"], accent: "#8fd8ff" },
  { id: "everyone", palette: ["#110a20", "#3a176a", "#e879f9"], accent: "#f0a6ff" },
  { id: "how", palette: ["#071315", "#0f3d3c", "#2dd4bf"], accent: "#6ee7d2" },
  { id: "discover", palette: ["#16070d", "#541330", "#ff5470"], accent: "#ff8197" },
  { id: "nearby", palette: ["#060e1a", "#0c2c4d", "#38bdf8"], accent: "#7dd3fc" },
  { id: "chat", palette: ["#140c06", "#4d2c0c", "#f5a524"], accent: "#ffc966" },
  { id: "safety", palette: ["#06120d", "#123d2a", "#4ade80"], accent: "#86efac" },
  { id: "personalise", palette: ["#0e0b16", "#2b2346", "#a5b4fc"], accent: "#c7d2fe" },
  { id: "outro", palette: ["#150912", "#4a1235", "#ff7a59"], accent: "#ffa385" },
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
