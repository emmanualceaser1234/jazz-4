import type { Metadata } from "next";
import Experience from "@/components/Experience";
import { StructuredData } from "@/components/StructuredData";
import { pageMetadata } from "@/content/seo";

/** The Arabic site, server-rendered right-to-left so search engines index it in Arabic. */
export const metadata: Metadata = pageMetadata("ar");

export default function Page() {
  return (
    <>
      <StructuredData lang="ar" />
      <Experience initialLang="ar" />
    </>
  );
}
