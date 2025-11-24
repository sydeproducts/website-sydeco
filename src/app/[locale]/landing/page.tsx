import Footer from "@/components/footer";
import Navbar from "@/components/navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { ArrowRight, CheckCircle2, Download, ShieldCheck } from "lucide-react";
import { Metadata } from "next";
import { Poppins } from "next/font/google";
import { useTranslations } from "next-intl";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Cybersecurity for Indonesia - National Guide to Digital Safety",
  description:
    "A national guide to digital safety for individuals, SMEs, companies, schools and government in Indonesia. Free PDF in English and Bahasa Indonesia, authored by Patrick Houyoux, PT SYDECO.",
};

const ENGLISH_PDF_URL =
  "/products/CYBER%20SECURITY%20FOR%20INDONESIA%20EN.pdf";

export default function LandingPage() {
  const t = useTranslations("landing");

  const heroBadges = ["PT SYDECO", "ARCHANGEL 2.0", "RITAPI"];

  const audiences = [
    {
      title: t("audiences.individuals.title"),
      description: t("audiences.individuals.description"),
    },
    {
      title: t("audiences.smes.title"),
      description: t("audiences.smes.description"),
    },
    {
      title: t("audiences.schools.title"),
      description: t("audiences.schools.description"),
    },
    {
      title: t("audiences.government.title"),
      description: t("audiences.government.description"),
    },
  ];

  const guideOutline = [
    {
      title: t("outline.part1.title"),
      body: t("outline.part1.body"),
    },
    {
      title: t("outline.part2.title"),
      body: t("outline.part2.body"),
    },
    {
      title: t("outline.part3.title"),
      body: t("outline.part3.body"),
    },
    {
      title: t("outline.part4.title"),
      body: t("outline.part4.body"),
    },
  ];

  const guideOutlineContinuation = [
    {
      title: t("outline.part5.title"),
      body: t("outline.part5.body"),
    },
    {
      title: t("outline.part6.title"),
      body: t("outline.part6.body"),
    },
    {
      title: t("outline.part7.title"),
      body: t("outline.part7.body"),
    },
    {
      title: t("outline.part8.title"),
      body: t("outline.part8.body"),
    },
  ];

  const releaseReasons = [
    {
      title: t("reasons.attacks.title"),
      description: t("reasons.attacks.description"),
    },
    {
      title: t("reasons.gap.title"),
      description: t("reasons.gap.description"),
    },
    {
      title: t("reasons.sovereignty.title"),
      description: t("reasons.sovereignty.description"),
    },
  ];

  const shareTargets = [
    t("share.targets.schools"),
    t("share.targets.smes"),
    t("share.targets.health"),
    t("share.targets.government"),
  ];

  return (
    <div className="font-sans bg-gradient-to-br from-gray-50 via-white to-blue-50 text-gray-900 dark:from-gray-950 dark:via-gray-900 dark:to-gray-800 dark:text-gray-100">
      <Navbar />

      <main className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-10">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%231e3a8a' fill-opacity='0.15'%3E%3Ccircle cx='40' cy='40' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
            }}
          />
        </div>

        <section className="relative pt-28 pb-16">
          <div className="container mx-auto px-6 sm:px-10 lg:px-16 relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-8">
              <div className="flex flex-wrap items-center gap-3">
                {heroBadges.map((label) => (
                  <Badge
                    key={label}
                    variant="outline"
                    className="border-blue-200 bg-white/60 text-blue-800 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-100"
                  >
                    {label}
                  </Badge>
                ))}
              </div>
              <Badge className="bg-blue-600 text-white shadow-sm">
                {t("hero.freeBadge")}
              </Badge>
            </div>

            <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] items-start">
              <div className="space-y-6">
                <Badge
                  variant="secondary"
                  className="bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200"
                >
                  {t("hero.badge")}
                </Badge>
                <h1
                  className={`${poppins.className} text-4xl sm:text-5xl font-bold leading-tight text-gray-900 dark:text-white`}
                >
                  {t("hero.title")}
                </h1>
                <div className="h-1 w-20 rounded-full bg-gradient-to-r from-amber-400 to-amber-500" />
                <p className="text-lg text-gray-700 dark:text-gray-200">
                  {t("hero.subtitle")}
                </p>
                <p className="text-base text-gray-600 dark:text-gray-300">
                  {t("hero.note")}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    asChild
                    className="bg-gradient-to-r from-blue-800 to-blue-600 text-white shadow-lg hover:from-blue-900 hover:to-blue-700"
                  >
                    <a href={ENGLISH_PDF_URL} target="_blank" rel="noreferrer">
                      <Download className="h-4 w-4" />
                      Download PDF
                    </a>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link href="#inside">
                      {t("cta.seeInside")}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>

                <div className="space-y-2 rounded-xl border border-blue-100 bg-white/80 p-4 shadow-sm dark:border-blue-900/60 dark:bg-gray-900/60">
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {t("hero.byline")}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      t("hero.meta.badge1"),
                      t("hero.meta.badge2"),
                      t("hero.meta.badge3"),
                    ].map((badge) => (
                      <Badge
                        key={badge}
                        variant="outline"
                        className="border-gray-200 bg-white text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                      >
                        {badge}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <Card className="relative overflow-hidden border-blue-100 bg-white/80 shadow-xl dark:border-blue-900/70 dark:bg-gray-900/70">
                <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-blue-600 via-amber-400 to-blue-700" />
                <div className="px-6 pt-8 pb-6 space-y-5">
                  <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700 dark:bg-blue-900/40 dark:text-blue-200">
                    <ShieldCheck className="h-4 w-4" />
                    {t("audiences.title")}
                  </div>
                  <div className="space-y-4">
                    {audiences.map((audience) => (
                      <div
                        key={audience.title}
                        className="flex gap-3 rounded-lg bg-gray-50 px-3 py-3 text-sm leading-relaxed text-gray-800 shadow-sm dark:bg-gray-800/70 dark:text-gray-100"
                      >
                        <CheckCircle2 className="mt-0.5 h-5 w-5 text-blue-500" />
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {audience.title}
                          </p>
                          <p className="text-gray-600 dark:text-gray-300">
                            {audience.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {t("audiences.footer")}
                  </p>
                </div>
              </Card>
            </div>
          </div>
        </section>

        <section
          id="inside"
          className="relative border-t border-gray-200 bg-white/80 py-16 dark:border-gray-800 dark:bg-gray-950/60"
        >
          <div className="container mx-auto px-6 sm:px-10 lg:px-16">
            <div className="mb-8 space-y-3 text-center">
              <Badge
                variant="secondary"
                className="bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200"
              >
                {t("outline.badge")}
              </Badge>
              <h2
                className={`${poppins.className} text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white`}
              >
                {t("outline.title")}
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                {t("outline.subtitle")}
              </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
              <div className="space-y-4">
                {guideOutline.map((item) => (
                  <Card
                    key={item.title}
                    className="gap-3 border-gray-200 bg-white/80 px-5 py-5 shadow-sm dark:border-gray-800 dark:bg-gray-900/70"
                  >
                    <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">
                      {item.title}
                    </p>
                    <p className="text-gray-700 dark:text-gray-200">
                      {item.body}
                    </p>
                  </Card>
                ))}
              </div>
              <div className="space-y-4">
                {guideOutlineContinuation.map((item) => (
                  <Card
                    key={item.title}
                    className="gap-3 border-gray-200 bg-white/80 px-5 py-5 shadow-sm dark:border-gray-800 dark:bg-gray-900/70"
                  >
                    <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">
                      {item.title}
                    </p>
                    <p className="text-gray-700 dark:text-gray-200">
                      {item.body}
                    </p>
                  </Card>
                ))}

                <Card className="gap-2 border-amber-200 bg-amber-50 px-5 py-5 text-sm shadow-sm dark:border-amber-800/60 dark:bg-amber-900/20">
                  <p className="text-base font-semibold text-amber-700 dark:text-amber-200">
                    {t("outline.languages.title")}
                  </p>
                  <p className="text-gray-800 dark:text-gray-100">
                    {t("outline.languages.body")}
                  </p>
                </Card>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-slate-900 py-16 text-white">
          <div className="container mx-auto px-6 sm:px-10 lg:px-16">
            <div className="mb-10 space-y-3 text-center">
              <Badge className="bg-white/15 text-white shadow-none">
                {t("reasons.badge")}
              </Badge>
              <h2
                className={`${poppins.className} text-3xl sm:text-4xl font-bold`}
              >
                {t("reasons.title")}
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {releaseReasons.map((reason) => (
                <Card
                  key={reason.title}
                  className="h-full border-white/15 bg-white/5 px-5 py-6 text-white shadow-lg backdrop-blur"
                >
                  <h3 className="text-xl font-semibold">{reason.title}</h3>
                  <p className="mt-3 text-sm text-blue-100">
                    {reason.description}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white/90 py-16 dark:bg-gray-950/60">
          <div className="container mx-auto px-6 sm:px-10 lg:px-16">
            <div className="mb-10 space-y-3 text-center">
              <Badge
                variant="secondary"
                className="bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200"
              >
                {t("about.badge")}
              </Badge>
              <h2
                className={`${poppins.className} text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white`}
              >
                {t("about.title")}
              </h2>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
              <Card className="border-gray-200 bg-white/80 px-6 py-6 shadow-sm dark:border-gray-800 dark:bg-gray-900/70">
                <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  {t("about.author.label")}
                </p>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {t("about.author.name")}
                </h3>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  {t("about.author.role")}
                </p>
                <p className="mt-3 text-gray-700 dark:text-gray-200">
                  {t("about.author.bio")}
                </p>
              </Card>

              <Card className="border-gray-200 bg-white/80 px-6 py-6 shadow-sm dark:border-gray-800 dark:bg-gray-900/70">
                <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  {t("about.company.label")}
                </p>
                <p className="mt-2 text-gray-700 dark:text-gray-200">
                  {t("about.company.body1")}
                </p>
                <p className="mt-2 text-gray-700 dark:text-gray-200">
                  {t("about.company.body2")}
                </p>
              </Card>
            </div>
          </div>
        </section>

        <section className="border-t border-gray-200 bg-white/90 py-16 dark:border-gray-800 dark:bg-gray-950/60">
          <div className="container mx-auto px-6 sm:px-10 lg:px-16">
            <div className="mb-6 space-y-3 text-center">
              <Badge
                variant="secondary"
                className="bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200"
              >
                {t("share.badge")}
              </Badge>
              <h2
                className={`${poppins.className} text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white`}
              >
                {t("share.title")}
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                {t("share.subtitle")}
              </p>
            </div>

            <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] items-start">
              <div className="space-y-3 rounded-xl border border-gray-200 bg-white/80 p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900/70">
                <ul className="space-y-2 text-gray-800 dark:text-gray-200">
                  {shareTargets.map((target) => (
                    <li key={target} className="flex items-start gap-3">
                      <CheckCircle2 className="mt-1 h-5 w-5 text-blue-500" />
                      <span>{target}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 shadow-sm dark:border-amber-800/60 dark:bg-amber-900/20 dark:text-amber-100">
                  {t("share.note")}
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  asChild
                  className="w-full justify-center bg-gradient-to-r from-blue-800 to-blue-600 text-white shadow-lg hover:from-blue-900 hover:to-blue-700"
                >
                  <a href={ENGLISH_PDF_URL} target="_blank" rel="noreferrer">
                    <Download className="h-4 w-4" />
                    Download PDF
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
