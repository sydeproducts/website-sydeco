import type { Metadata } from "next";

import { ConstitutionFrArticle } from "@/components/doctrine/constitution-fr";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Doctrine fondatrice des Nouvelles Intelligences (FR)",
  description:
    "Principes préalables pour un ordre constitutionnel permettant aux Nouvelles Intelligences de participer à leur régulation.",
});

export default function ConstitutionNouvellesIntelligencesFRPage() {
  return <ConstitutionFrArticle />;
}
