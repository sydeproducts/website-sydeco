import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

const meta: Record<string, { title: string; description: string }> = {
  en: {
    title: "RISKIPSO Sovereign SOC-AI-SOAR",
    description:
      "Sovereign SOC-AI-SOAR platform in preparation by PT Sydeco: advisory LightML triage with two-person authorization and reversible leases.",
  },
  fr: {
    title: "RISKIPSO SOC-AI-SOAR Souverain",
    description:
      "Plateforme SOC-AI-SOAR souveraine en préparation par PT Sydeco : triage consultatif LightML avec double validation humaine.",
  },
  id: {
    title: "RISKIPSO SOC-AI-SOAR Berdaulat",
    description:
      "Platform SOC-AI-SOAR berdaulat dalam persiapan oleh PT Sydeco: triase penasihat LightML dengan otorisasi ganda manusia.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(meta[locale] ?? meta.en);
}

export default function RiskipsoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
