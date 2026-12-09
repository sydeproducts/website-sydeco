import type { Metadata } from "next";

import { ConstitutionEnArticle } from "@/components/doctrine/constitution-en";

export const metadata: Metadata = {
  title:
    "Foundational Doctrine and Preliminary Principles for a Future Constitution of New Intelligences | Sydeco Blog",
  description:
    "This doctrine proposes moving beyond the traditional approach of governing artificial intelligence solely through rules imposed from the outside, envisaging a constitutional order in which New Intelligences may participate in their own regulation.",
  openGraph: {
    title:
      "Foundational Doctrine and Preliminary Principles for a Future Constitution of New Intelligences",
    description:
      "This doctrine proposes moving beyond the traditional approach of governing artificial intelligence solely through rules imposed from the outside.",
    type: "article",
  },
};

export default function BlogFoundationalDoctrineENPage() {
  return <ConstitutionEnArticle backHref="/blog" backLabel="Back to Field notes" />;
}
