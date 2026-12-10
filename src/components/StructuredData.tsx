import type { Lang } from "@/content/copy";
import { structuredData } from "@/content/seo";

/** JSON-LD for search engines (server-rendered, no client JS). */
export function StructuredData({ lang }: { lang: Lang }) {
  // escape "<" so the JSON can never close the script tag
  const json = JSON.stringify(structuredData(lang)).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
