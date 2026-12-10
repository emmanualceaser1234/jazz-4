import type { Metadata } from "next";
import type { Lang } from "./copy";
import { site } from "./site";

/**
 * Public address of the site, used for canonical links, hreflang, the sitemap and social cards.
 * Launch checklist: set NEXT_PUBLIC_SITE_URL (e.g. https://jazz.example) in the hosting environment.
 * On Vercel the production domain is picked up automatically.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");

export const PATHS: Record<Lang, string> = { en: "/", ar: "/ar" };

const META: Record<Lang, { title: string; description: string; ogTitle: string; ogDescription: string; locale: string }> = {
  en: {
    title: "Jazz · Dating for adults, with Maya to help you say hello",
    description:
      "Jazz is an 18+ dating app. Discover people nearby, match when you both like each other, chat and make plans, with Maya to help you start the conversation.",
    ogTitle: "Jazz · Dating for adults",
    ogDescription: "Discover people nearby, match when you both like each other, and start a conversation. Maya can help with the first message.",
    locale: "en_IN",
  },
  // Arabic copy: have a native speaker review before launch (same as the on-page Arabic).
  ar: {
    title: "جاز · تطبيق مواعدة للبالغين، ومايا تساعدك على قول مرحبًا",
    description:
      "جاز تطبيق مواعدة للبالغين +18. اكتشف أشخاصًا بالقرب منك، وتطابق عندما يُعجب كلٌّ منكما بالآخر، وتحدّث وخطّط للقاء، ومايا تساعدك على بدء المحادثة.",
    ogTitle: "جاز · تطبيق مواعدة للبالغين",
    ogDescription: "اكتشف أشخاصًا بالقرب منك، وتطابق عندما يُعجب كلٌّ منكما بالآخر، وابدأ محادثة. ومايا تساعدك في الرسالة الأولى.",
    locale: "ar_AE",
  },
};

/** Per-language page metadata: title, description, canonical + hreflang alternates, Open Graph and X card. */
export function pageMetadata(lang: Lang): Metadata {
  const m = META[lang];
  const other: Lang = lang === "en" ? "ar" : "en";
  return {
    title: m.title,
    description: m.description,
    alternates: {
      canonical: PATHS[lang],
      languages: { en: PATHS.en, ar: PATHS.ar, "x-default": PATHS.en },
    },
    openGraph: {
      type: "website",
      siteName: "Jazz",
      url: PATHS[lang],
      title: m.ogTitle,
      description: m.ogDescription,
      locale: m.locale,
      alternateLocale: [META[other].locale],
      // the card from app/opengraph-image.tsx, listed so /ar keeps it (a page openGraph replaces the inherited one)
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: META.en.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: m.ogTitle,
      description: m.ogDescription,
      images: ["/opengraph-image"],
    },
  };
}

/** schema.org data for search engines. Kept to facts the brief allows (no store, pricing or availability claims). */
export function structuredData(lang: Lang) {
  const url = SITE_URL + (PATHS[lang] === "/" ? "" : PATHS[lang]);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: site.company,
        url: SITE_URL,
        logo: `${SITE_URL}/icon.svg`,
        brand: { "@type": "Brand", name: "Jazz" },
      },
      {
        "@type": "WebSite",
        "@id": `${url}#website`,
        name: "Jazz",
        url,
        inLanguage: lang,
        description: META[lang].description,
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
    ],
  };
}
