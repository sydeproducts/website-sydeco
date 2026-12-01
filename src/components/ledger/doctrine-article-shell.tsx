import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";

import Footer from "@/components/footer";
import Navbar from "@/components/navbar";
import { Link } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

export function DoctrineArticleShell({
  backHref,
  backLabel,
  langCode,
  title,
  author,
  authorImage,
  role,
  date,
  readTime,
  pdfHref,
  pdfLabel,
  bioTitle,
  bioBody,
  children,
}: {
  backHref: string;
  backLabel: string;
  langCode: string;
  title: string;
  author: string;
  authorImage?: string;
  role: string;
  date: string;
  readTime: string;
  pdfHref: string;
  pdfLabel: string;
  bioTitle: string;
  bioBody: string;
  children: React.ReactNode;
}) {
  return (
    <div className="font-sans">
      <Navbar />
      <main id="main" tabIndex={-1}>
        <article className="mx-auto max-w-[1440px] pt-10 pb-24 wrap-pad">
          <div className="max-w-[68ch]">
            <Link
              href={backHref}
              className={cn(
                "inline-flex h-11 items-center gap-2 font-mono text-mono-label uppercase text-sy-muted hover:text-sy-ink hover:underline underline-offset-4",
                linkFocus
              )}
            >
              <ArrowLeft aria-hidden className="size-4 text-sy-accent" />
              {backLabel}
            </Link>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="rounded-chip bg-sy-surface px-2 py-1 font-mono text-mono-chip uppercase text-sy-ink">
                {langCode}
              </span>
              <span className="font-mono text-mono-data text-sy-muted">
                {date} · {readTime}
              </span>
            </div>

            <h1 className="mt-4 text-h2 text-sy-ink">{title}</h1>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-b border-sy-hairline py-4">
              <div className="flex items-center gap-4">
                {authorImage && (
                  <div className="relative size-12 shrink-0 overflow-hidden border border-sy-hairline bg-sy-paper">
                    <Image
                      src={authorImage}
                      alt={author}
                      fill
                      sizes="48px"
                      className="object-cover object-top"
                    />
                  </div>
                )}
                <div>
                  <p className="text-title-s text-sy-ink">{author}</p>
                  <p className="text-body-xs text-sy-muted">{role}</p>
                </div>
              </div>
              <a
                href={pdfHref}
                download
                className={cn(
                  "group inline-flex h-11 items-center gap-2 text-button text-sy-accent-text hover:underline underline-offset-4",
                  linkFocus
                )}
              >
                {pdfLabel}
                <ArrowRight
                  aria-hidden
                  className="size-[18px] text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
                />
              </a>
            </div>

            <div className="mt-10 space-y-6 text-body text-sy-ink">{children}</div>

            <aside className="mt-16 border-t border-sy-hairline pt-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                {authorImage && (
                  <div className="relative size-20 shrink-0 overflow-hidden border border-sy-hairline bg-sy-paper">
                    <Image
                      src={authorImage}
                      alt={author}
                      fill
                      sizes="80px"
                      className="object-cover object-top"
                    />
                  </div>
                )}
                <div>
                  <h2 className="font-mono text-mono-caps uppercase text-sy-muted">
                    {bioTitle}
                  </h2>
                  <p className="mt-3 text-body-s text-sy-muted">{bioBody}</p>
                </div>
              </div>
            </aside>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
