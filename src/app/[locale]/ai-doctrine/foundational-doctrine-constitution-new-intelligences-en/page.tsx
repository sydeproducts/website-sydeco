import type { Metadata } from "next";

import { ConstitutionEnArticle } from "@/components/doctrine/constitution-en";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Foundational Doctrine for New Intelligences (EN)",
  description:
    "Preliminary principles for a future constitutional order in which New Intelligences participate in accountable self-regulation.",
});

export default function FoundationalDoctrineENPage() {
  return <ConstitutionEnArticle />;
}
