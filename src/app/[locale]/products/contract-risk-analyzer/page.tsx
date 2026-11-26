import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import Footer from "@/components/footer";
import { Motion } from "@/components/home/motion";
import { Screen } from "@/components/home/screen";
import { ProductBreadcrumb } from "@/components/ledger/product-breadcrumb";
import { SpecSheet } from "@/components/ledger/spec-sheet";
import { StatFigure } from "@/components/ledger/stat-figure";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import {
  craCapabilities,
  craFindings,
  craPricingPlans,
  craSpecs,
  craStats,
  craUseCases,
} from "@/data/contract-risk-analyzer";
import { TAPLINK_HREF } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

export default function ContractRiskAnalyzerPage() {
  const t = useTranslations();

  return (
    <div className="font-sans">
      <Navbar />
      {/* Neutral Logo Rule: Contract Risk Analyzer has no product logo, so it uses the house teal. */}
      <main data-product="contract-risk-analyzer">
        <ProductBreadcrumb
          homeLabel={t("productDetail.breadcrumb.home")}
          productsLabel={t("productDetail.breadcrumb.products")}
          current="Contract Risk Analyzer"
        />

        {/* 1. Hero */}
        <Screen>
          <div className="grid grid-cols-1 items-start gap-10 pt-10 pb-20 lg:grid-cols-[51%_49%]">
            <div className="max-w-[588px]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-chip bg-sy-surface px-2 py-1 font-mono text-mono-chip uppercase text-sy-muted">
                  Legal AI
                </span>
                <span className="font-mono text-mono-caps uppercase text-sy-muted">
                  by Sydeco
                </span>
              </div>
              <h1 className="mt-6 text-display text-sy-ink" data-enter="1">
                Contract Risk Analyzer
              </h1>
              <p className="mt-6 max-w-[520px] text-lead text-sy-muted" data-enter="2">
                Analisis kontrak berbasis AI yang mendeteksi klausul berbahaya, abusif,
                dan yang hilang — memberikan skor risiko komprehensif dan laporan PDF
                profesional dalam hitungan menit.
              </p>

              {/* First Contract Review Pricing Strip */}
              <div
                className="mt-8 flex flex-col justify-between gap-3 border border-sy-hairline bg-sy-paper p-5 sm:flex-row sm:items-center"
                data-enter="3"
              >
                <div>
                  <p className="font-mono text-mono-label uppercase text-sy-accent-text">
                    First Contract Review
                  </p>
                  <p className="mt-1 text-body-xs text-sy-muted">
                    Mulai analisis kontrak hukum Anda sekarang
                  </p>
                </div>
                <p className="font-mono text-mono-label text-sy-ink">
                  Rp 250.000 – Rp 500.000
                </p>
              </div>

              <div
                className="mt-8 flex flex-wrap items-center gap-x-9 gap-y-3"
                data-enter="5"
              >
                <Button asChild>
                  <a href={TAPLINK_HREF} target="_blank" rel="noopener noreferrer">
                    Coba Sekarang
                  </a>
                </Button>
                <a
                  href="#pricing"
                  className={cn(
                    "group inline-flex h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4",
                    linkFocus
                  )}
                >
                  Lihat Harga
                  <ArrowRight
                    aria-hidden
                    className="size-[18px] text-sy-accent transition-transform group-hover:translate-x-0.5"
                  />
                </a>
              </div>
            </div>

            {/* Depicted Analysis Console */}
            <div className="rounded-stage bg-sy-wash p-5 lg:p-8" data-enter="7">
              <div className="overflow-hidden rounded-window border border-sy-hairline bg-sy-paper shadow-[0_14px_32px_rgba(18,23,26,0.20)]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sy-hairline bg-sy-surface px-5 py-3">
                  <span className="font-mono text-mono-label uppercase text-sy-ink">
                    Analisis Aktif · Kontrak Pengadaan 2025
                  </span>
                  <span className="rounded-chip bg-sy-wash px-2 py-0.5 font-mono text-mono-chip uppercase text-sy-accent-text">
                    Laporan PDF Siap
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-mono text-mono-caps uppercase text-sy-muted">
                      Risk Score
                    </span>
                    <span className="font-mono text-title text-sy-ink">72/100</span>
                  </div>
                  <div className="mt-2 h-2 w-full bg-sy-surface">
                    <div className="h-full w-[72%] bg-sy-accent" />
                  </div>
                  <p className="mt-2 font-mono text-mono-data text-sy-muted">
                    Risiko Sedang — Review Disarankan
                  </p>

                  <div className="mt-6 border-t border-sy-hairline">
                    {craFindings.map((item) => (
                      <div
                        key={item.type}
                        className={cn(
                          "flex h-11 items-center justify-between border-b border-sy-hairline px-3 font-mono text-mono-data",
                          item.verdict === "blocked" && "bg-sy-wash"
                        )}
                      >
                        <span className="text-sy-ink">{item.type}</span>
                        <span
                          className={cn(
                            "rounded-chip px-2 py-0.5 font-mono text-mono-chip uppercase",
                            item.verdict === "blocked" && "bg-sy-ink text-sy-paper",
                            item.verdict === "flagged" &&
                              "bg-sy-wash text-sy-accent-text",
                            item.verdict === "pass" && "bg-sy-surface text-sy-muted"
                          )}
                        >
                          {item.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-sy-hairline bg-sy-surface px-5 py-3 font-mono text-mono-data text-sy-muted">
                  Selesai dianalisis dalam 3 menit 24 detik
                </div>
              </div>
            </div>
          </div>
        </Screen>

        {/* 2. Dark Band — single dark band for measured quick stats */}
        <section className="bg-sy-inv-bg text-sy-inv-ink">
          <div className="mx-auto max-w-[1440px] py-20 wrap-pad">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-0">
              {craStats.map((stat) => (
                <StatFigure
                  key={stat.caption}
                  figure={stat.figure}
                  caption={stat.caption}
                  source={stat.source}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 3. Capabilities */}
        <Screen>
          <div className="py-24">
            <h2 className="text-h2 text-sy-ink" data-reveal="">
              Kemampuan Utama
            </h2>
            <p
              className="mt-4 max-w-[68ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              Contract Risk Analyzer dilengkapi dengan 6 kemampuan analisis utama yang
              bekerja bersama-sama untuk memberikan gambaran risiko kontrak yang
              komprehensif.
            </p>
            <div className="mt-12 grid grid-cols-1 gap-x-6 min-[768px]:grid-cols-2">
              {craCapabilities.map((cap, index) => (
                <div
                  key={cap.title}
                  data-reveal=""
                  style={
                    { "--sd": `${Math.min(160 + index * 80, 400)}ms` } as CSSProperties
                  }
                  className="sy-rule-t pt-6 pb-10"
                >
                  <p className="font-mono text-mono-data text-sy-muted">{cap.num}</p>
                  <h3 className="mt-3 text-h3 text-sy-ink">{cap.title}</h3>
                  <p className="mt-3 max-w-[56ch] text-body-s text-sy-muted">
                    {cap.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Screen>

        {/* 4. Use Cases */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink" data-reveal="">
              Siapa yang Menggunakan?
            </h2>
            <p
              className="mt-4 max-w-[68ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              Contract Risk Analyzer dirancang untuk para profesional yang bekerja
              dengan kontrak secara reguler.
            </p>
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {craUseCases.map((uc, index) => (
                <div
                  key={uc.sector}
                  data-reveal=""
                  style={{ "--sd": `${160 + index * 80}ms` } as CSSProperties}
                  className="sy-rule-t pt-6 pb-8"
                >
                  <h3 className="text-title text-sy-ink">{uc.sector}</h3>
                  <p className="mt-3 text-body-s text-sy-muted">{uc.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Pricing */}
        <section id="pricing" className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink" data-reveal="">
              Harga & Paket
            </h2>
            <p
              className="mt-4 max-w-[68ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              Mulai dari{" "}
              <span className="font-mono text-sy-ink">Rp 250.000</span> hingga{" "}
              <span className="font-mono text-sy-ink">Rp 500.000</span> per bulan. Pilih
              paket yang sesuai dengan kebutuhan Anda.
            </p>

            <div className="mt-10 grid max-w-[960px] grid-cols-1 gap-6 md:grid-cols-2">
              {craPricingPlans.map((plan) => (
                <div
                  key={plan.name}
                  className={cn(
                    "flex flex-col justify-between bg-sy-paper p-8",
                    plan.highlight
                      ? "border-2 border-sy-ink"
                      : "border border-sy-hairline"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-h3 text-sy-ink">{plan.name}</h3>
                      {plan.badge && (
                        <span className="rounded-chip bg-sy-wash px-2 py-1 font-mono text-mono-chip uppercase text-sy-accent-text">
                          {plan.badge}
                        </span>
                      )}
                    </div>
                    <p className="mt-4 font-mono">
                      <span className="text-title text-sy-ink">{plan.price}</span>{" "}
                      <span className="text-mono-data text-sy-muted">{plan.period}</span>
                    </p>
                    <p className="mt-3 text-body-s text-sy-muted">{plan.description}</p>
                    <ul className="mt-6 divide-y divide-sy-hairline border-t border-sy-hairline">
                      {plan.features.map((feature) => (
                        <li key={feature} className="py-2.5 text-body-s text-sy-ink">
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8">
                    <Button
                      asChild
                      variant={plan.highlight ? "default" : "outline"}
                      className="w-full"
                    >
                      <a href={TAPLINK_HREF} target="_blank" rel="noopener noreferrer">
                        {plan.cta}
                      </a>
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-8 text-body-s text-sy-muted">
              Butuh volume lebih besar atau deployment on-premises?{" "}
              <a
                href={TAPLINK_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "text-sy-accent-text underline-offset-4 hover:underline",
                  linkFocus
                )}
              >
                Hubungi tim sales kami →
              </a>
            </p>
          </div>
        </section>

        {/* 6. Specifications */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="text-h2 text-sy-ink" data-reveal="">
                  Spesifikasi Teknis
                </h2>
                <p className="mt-4 text-lead-s text-sy-muted">
                  Detail teknis Contract Risk Analyzer.
                </p>
              </div>
              <div className="rounded-stage bg-sy-wash p-6 lg:col-span-7 lg:p-8">
                <SpecSheet head="Spesifikasi Teknis" rows={craSpecs} />
              </div>
            </div>
          </div>
        </section>

        {/* 7. Closing CTA */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink">Mulai Analisis Kontrak Anda</h2>
            <p className="mt-4 max-w-[68ch] text-lead text-sy-muted">
              Lindungi organisasi Anda dari risiko kontrak yang tidak terlihat. Hubungi
              tim Sydeco dan mulai uji coba Contract Risk Analyzer sekarang.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-9 gap-y-3">
              <Button asChild>
                <a href={TAPLINK_HREF} target="_blank" rel="noopener noreferrer">
                  Hubungi Kami
                </a>
              </Button>
              <Link
                href="/products"
                className={cn(
                  "group inline-flex h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4",
                  linkFocus
                )}
              >
                Lihat Semua Produk
                <ArrowRight
                  aria-hidden
                  className="size-[18px] text-sy-accent transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </div>
            <p className="mt-8 border-t border-sy-hairline pt-6 text-body-s text-sy-muted">
              Butuh bantuan memilih paket yang tepat?{" "}
              <span className="font-medium text-sy-ink">
                Tim ahli kami siap membantu
              </span>{" "}
              dengan konsultasi gratis.
            </p>
          </div>
        </section>
      </main>
      <Footer />
      <Motion />
    </div>
  );
}
