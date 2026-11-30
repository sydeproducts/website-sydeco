import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

const meta: Record<string, { title: string; description: string }> = {
  en: {
    title: "MiniFW-AI Sector Firewalls",
    description:
      "Six sector-tuned AI firewalls for government, financial institutions, hospitals, schools, legal practices, and establishments.",
  },
  fr: {
    title: "Pare-feu Sectoriels MiniFW-AI",
    description:
      "Six pare-feu IA adaptés aux secteurs : gouvernement, finance, hôpitaux, écoles, cabinets juridiques et établissements.",
  },
  id: {
    title: "Firewall Sektor MiniFW-AI",
    description:
      "Enam firewall AI yang disesuaikan per sektor untuk pemerintahan, keuangan, rumah sakit, sekolah, hukum, dan institusi.",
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

export default function MiniFWLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
