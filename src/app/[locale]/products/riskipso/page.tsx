"use client";

import type { CSSProperties } from "react";
import { useState } from "react";
import Image from "next/image";
import { ArrowRight, ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import Footer from "@/components/footer";
import Close from "@/components/home/close";
import { Screen } from "@/components/home/screen";
import { ProductBreadcrumb } from "@/components/ledger/product-breadcrumb";
import Navbar from "@/components/navbar";
import { RiskipsoConsole } from "@/components/products/riskipso-console";
import { Button } from "@/components/ui/button";
import { getRiskipsoCopy } from "@/data/riskipso";
import { demoHref, whatsappHref } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

export default function RiskipsoProductPage() {
  const locale = useLocale();
  const t = useTranslations("productDetail");
  const copy = getRiskipsoCopy(locale);
  const [openFaqs, setOpenFaqs] = useState<number[]>([0, 1, 2]);

  const toggleFaq = (index: number) => {
    setOpenFaqs((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  return (
    <div className="font-sans">
      <Navbar />
      <main id="main" tabIndex={-1} data-product="riskipso">
        <ProductBreadcrumb
          homeLabel={copy.breadcrumb.home}
          productsLabel={copy.breadcrumb.products}
          current="RISKIPSO"
          status={copy.breadcrumb.status}
        />

        {/* 1. Hero */}
        <Screen>
          <div className="grid grid-cols-1 items-start gap-10 pt-10 pb-20 lg:grid-cols-[55%_45%]">
            <div className="max-w-[588px]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-chip bg-sy-surface px-2 py-1 font-mono text-mono-chip uppercase text-sy-muted">
                  {copy.hero.status}
                </span>
                <span className="font-mono text-mono-caps uppercase text-sy-muted">
                  by Sydeco
                </span>
              </div>
              <h1 className="mt-6 text-display text-sy-ink" data-enter="1">
                {copy.hero.title}
              </h1>
              <p className="mt-6 max-w-[540px] text-lead text-sy-muted" data-enter="2">
                {copy.hero.lead}
              </p>
              <div
                className="mt-10 flex flex-wrap items-center gap-x-9 gap-y-3"
                data-enter="3"
              >
                <Button asChild>
                  <Link href={demoHref("riskipso")}>{copy.hero.primaryCta}</Link>
                </Button>
                <Button asChild variant="outline">
                  <a
                    href={whatsappHref("RISKIPSO")}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t("whatsappSales")}
                  </a>
                </Button>
                <a
                  href="#how-it-works"
                  className={cn(
                    "group inline-flex h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4",
                    linkFocus
                  )}
                >
                  {copy.hero.secondaryCta}
                  <ArrowRight
                    aria-hidden
                    className="size-[18px] text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
                  />
                </a>
              </div>
            </div>

            {/* Product Identity Stage */}
            <div className="rounded-stage bg-sy-wash p-6 lg:p-8" data-enter="7">
              <div className="flex justify-center">
                <div className="flex aspect-square w-[260px] max-w-full items-center justify-center border border-sy-hairline bg-sy-paper p-6">
                  <Image
                    src="/products/riskipso-logo.png"
                    alt="RISKIPSO"
                    width={212}
                    height={212}
                    className="size-full object-contain"
                    priority
                  />
                </div>
              </div>
              <div className="mt-8 bg-sy-paper p-5 shadow-[0_8px_20px_rgba(18,23,26,0.14)]">
                <div className="flex items-baseline justify-between gap-4 border-b border-sy-hairline pb-3">
                  <p className="text-title text-sy-ink">RISKIPSO</p>
                  <p className="font-mono text-mono-caps uppercase text-sy-accent-text">
                    by Sydeco
                  </p>
                </div>
                <p className="mt-3 font-mono text-mono-label uppercase text-sy-muted">
                  {copy.hero.plateTagline}
                </p>
                <ul className="mt-4 divide-y divide-sy-hairline border-t border-sy-hairline font-mono text-mono-data text-sy-ink">
                  {copy.hero.specs.map((spec) => (
                    <li key={spec} className="py-2">
                      {spec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Screen>

        {/* 2. The Problem */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="text-h2 text-sy-ink" data-reveal="">
                  {copy.problem.title}
                </h2>
                <p className="mt-4 font-mono text-mono-caps uppercase text-sy-accent-text">
                  {copy.problem.meta}
                </p>
              </div>
              <div className="lg:col-span-7">
                <p
                  className="max-w-[54ch] text-lead-s text-sy-muted"
                  data-reveal=""
                  style={{ "--sd": "80ms" } as CSSProperties}
                >
                  {copy.problem.body}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. How It Works — the single dark band on the page */}
        <section
          id="how-it-works"
          className="bg-sy-inv-bg text-sy-inv-ink min-[1024px]:min-h-[900px]"
        >
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-inv-ink" data-reveal="">
              {copy.workflow.title}
            </h2>
            <p
              className="mt-4 max-w-[54ch] text-lead-s text-sy-inv-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {copy.workflow.lead}
            </p>
            <ol className="mt-12 grid grid-cols-1 gap-y-8 border-t border-sy-inv-surface pt-8 md:grid-cols-2 lg:grid-cols-5 lg:gap-x-0">
              {copy.workflow.steps.map((step, idx) => (
                <li
                  key={step.num}
                  data-reveal=""
                  style={{ "--sd": `${Math.min(160 + idx * 80, 400)}ms` } as CSSProperties}
                  className="flex flex-col justify-between border-b border-sy-inv-surface pb-6 lg:border-r lg:border-b-0 lg:px-6 lg:pb-0 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
                >
                  <div>
                    <p className="font-mono text-mono-label text-sy-inv-accent">
                      {step.num}
                    </p>
                    <h3 className="mt-4 text-title text-sy-inv-ink">{step.title}</h3>
                    <p className="mt-3 text-body-s text-sy-inv-muted">{step.desc}</p>
                  </div>
                  <p className="mt-6 font-mono text-mono-caps uppercase text-sy-inv-muted">
                    {step.tag}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 4. Core Benefits — ruled tiles */}
        <Screen>
          <div className="py-24">
            <h2 className="max-w-[680px] text-h2 text-sy-ink" data-reveal="">
              {copy.benefits.title}
            </h2>
            <p
              className="mt-4 max-w-[54ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {copy.benefits.lead}
            </p>
            <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-3">
              {copy.benefits.items.map((benefit, index) => (
                <div
                  key={benefit.title}
                  data-reveal=""
                  style={{ "--sd": `${160 + index * 80}ms` } as CSSProperties}
                  className="sy-rule-t flex flex-col justify-between pt-6 pb-8"
                >
                  <div>
                    <h3 className="text-h3 text-sy-ink">{benefit.title}</h3>
                    <p className="mt-3 text-body-s text-sy-muted">{benefit.desc}</p>
                  </div>
                  <p className="mt-8 font-mono text-mono-caps uppercase text-sy-accent-text">
                    {benefit.subtitle}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Screen>

        {/* 5. Interactive Triage Console Preview */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink" data-reveal="">
              {copy.preview.title}
            </h2>
            <p
              className="mt-4 max-w-[54ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {copy.preview.lead}
            </p>
            <div className="mt-10">
              <RiskipsoConsole
                noticeTitle={copy.preview.noticeTitle}
                noticeBody={copy.preview.noticeBody}
              />
            </div>
          </div>
        </section>

        {/* 6. FAQ & Contact */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink" data-reveal="">
              {copy.faq.title}
            </h2>
            <p
              className="mt-4 max-w-[68ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {copy.faq.lead}
            </p>
            <div className="mt-10 max-w-[840px] border-t border-sy-hairline">
              {copy.faq.items.map((faq, index) => {
                const isOpen = openFaqs.includes(index);
                return (
                  <div key={faq.q} className="border-b border-sy-hairline">
                    <button
                      type="button"
                      onClick={() => toggleFaq(index)}
                      aria-expanded={isOpen}
                      className={cn(
                        "flex w-full items-start justify-between gap-6 py-5 text-left transition-colors hover:bg-sy-wash",
                        linkFocus
                      )}
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="font-mono text-mono-data text-sy-muted">
                          0{index + 1}
                        </span>
                        <span className="text-title text-sy-ink">{faq.q}</span>
                      </span>
                      <ChevronDown
                        aria-hidden
                        className={cn(
                          "mt-1 size-5 shrink-0 text-sy-accent transition-transform motion-reduce:transition-none",
                          isOpen && "rotate-180"
                        )}
                      />
                    </button>
                    {isOpen && (
                      <p className="max-w-[54ch] pb-6 pl-9 text-body text-sy-muted">
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="mt-10">
              <Button asChild className="whitespace-normal text-center sm:whitespace-nowrap">
                <Link href={demoHref("riskipso")}>{copy.faq.cta}</Link>
              </Button>
            </div>
          </div>
        </section>
        <Close href={demoHref("riskipso")} className="border-t border-sy-hairline" />
      </main>
      <Footer />
    </div>
  );
}
