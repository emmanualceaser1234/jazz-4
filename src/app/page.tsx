import type { Metadata } from "next";
import Experience from "@/components/Experience";
import { StructuredData } from "@/components/StructuredData";
import { pageMetadata } from "@/content/seo";

export const metadata: Metadata = pageMetadata("en");

export default function Page() {
  return (
    <>
      <StructuredData lang="en" />
      <Experience initialLang="en" />
    </>
  );
}
