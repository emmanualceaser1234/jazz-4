"use client";
import { useCopy } from "@/lib/context";
import { site } from "@/content/site";
import { RollText } from "./ui/Button";

export function usePolicyLinks() {
  const { footer } = useCopy();
  return [
    { label: footer.privacy, href: site.links.privacy },
    { label: footer.childSafety, href: site.links.childSafety },
    { label: footer.deleteAccount, href: site.links.deleteAccount },
    { label: footer.terms, href: site.links.terms },
    { label: footer.support, href: site.links.support },
  ];
}

export function PolicyLinks({ className }: { className?: string }) {
  const links = usePolicyLinks();
  return (
    <ul className={`policy-links ${className ?? ""}`}>
      {links.map((l) => (
        <li key={l.label}>
          <a href={l.href} className="tlink">
            <RollText text={l.label} />
          </a>
        </li>
      ))}
    </ul>
  );
}
