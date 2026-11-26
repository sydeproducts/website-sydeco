import type { Metadata } from "next";

import { ConstitutionFrArticle } from "@/components/doctrine/constitution-fr";

export const metadata: Metadata = {
  title:
    "Doctrine fondatrice et principes préalables d'une future Constitution des Nouvelles Intelligences | Sydeco Blog",
  description:
    "Cette doctrine propose de dépasser l'approche traditionnelle consistant à encadrer les intelligences artificielles uniquement par des règles imposées de l'extérieur, envisageant la création d'un ordre constitutionnel permettant aux Nouvelles Intelligences de participer à leur propre régulation.",
  openGraph: {
    title:
      "Doctrine fondatrice et principes préalables d'une future Constitution des Nouvelles Intelligences",
    description:
      "Cette doctrine propose de dépasser l'approche traditionnelle consistant à encadrer les intelligences artificielles uniquement par des règles imposées de l'extérieur.",
    type: "article",
  },
};

export default function BlogConstitutionNouvellesIntelligencesFRPage() {
  return <ConstitutionFrArticle backHref="/blog" backLabel="Retour aux Notes" />;
}
