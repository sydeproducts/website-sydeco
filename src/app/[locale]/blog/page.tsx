"use client";

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import Footer from "@/components/footer";
import { Motion } from "@/components/home/motion";
import { Screen } from "@/components/home/screen";
import Navbar from "@/components/navbar";
import { Link } from "@/i18n/navigation";
import {
  blogThumbnailUrl,
  formatIsoDate,
  plainExcerpt,
  type ApiBlog,
} from "@/lib/blog";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

export default function BlogPage() {
  const locale = useLocale();
  const t = useTranslations("blogPage");
  const [posts, setPosts] = useState<ApiBlog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const fetchBlogs = async () => {
      try {
        setLoading(true);
        const query = new URLSearchParams({ page: "1", perpage: "10", lang: locale });
        const res = await fetch(`/api/blogs?${query.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          setPosts([]);
          return;
        }
        const json = await res.json();
        setPosts(Array.isArray(json?.data) ? json.data : []);
      } catch (e: unknown) {
        if (
          typeof e === "object" &&
          e &&
          "name" in e &&
          (e as { name?: string }).name === "AbortError"
        ) {
          return;
        }
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
    return () => controller.abort();
  }, [locale]);

  const [latest, ...rest] = posts;
  const latestThumb = latest ? blogThumbnailUrl(latest.thumbnail) : null;

  return (
    <div className="font-sans">
      <Navbar />
      <main>
        <Screen>
          <div className="pt-10 pb-24">
            <h1 className="text-h2 text-sy-ink" data-reveal="">
              {t("h2")}
            </h1>
            <p
              className="mt-4 text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {t("lead")}
            </p>

            {loading ? (
              <p className="mt-12 border-t border-sy-hairline pt-6 font-mono text-mono-data text-sy-muted">
                {t("loading")}
              </p>
            ) : !latest ? (
              <div className="mt-12 border-t border-b border-sy-hairline py-10">
                <p className="font-mono text-mono-caps uppercase text-sy-muted">
                  {t("emptyLabel")}
                </p>
                <p className="mt-3 max-w-[68ch] text-body text-sy-muted">
                  {t("emptyBody")}
                </p>
              </div>
            ) : (
              <>
                {/* Latest entry */}
                <article
                  className={cn(
                    "mt-10 grid grid-cols-1 items-start gap-8 border-t border-b border-sy-hairline py-8",
                    latestThumb && "lg:grid-cols-[1fr_420px]"
                  )}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      <span className="font-mono text-mono-caps uppercase text-sy-accent-text">
                        {t("latestLabel")}
                      </span>
                      <time
                        dateTime={latest.created_at}
                        className="font-mono text-mono-data text-sy-muted"
                      >
                        {formatIsoDate(latest.created_at)}
                      </time>
                      {latest.writer && (
                        <span className="font-mono text-mono-data text-sy-muted">
                          · {latest.writer}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-4 max-w-[68ch] text-h3 text-sy-ink">
                      <Link
                        href={`/blog/${latest.slug}`}
                        className={cn("hover:underline underline-offset-4", linkFocus)}
                      >
                        {latest.title}
                      </Link>
                    </h2>
                    {latest.content && (
                      <p className="mt-3 max-w-[68ch] text-body text-sy-muted">
                        {plainExcerpt(latest.content)}
                      </p>
                    )}
                    <div className="mt-6">
                      <Link
                        href={`/blog/${latest.slug}`}
                        className={cn(
                          "group inline-flex h-11 items-center gap-2 font-mono text-mono-label uppercase text-sy-ink hover:underline underline-offset-4",
                          linkFocus
                        )}
                      >
                        {t("readEntry")}
                        <ArrowRight
                          aria-hidden
                          className="size-[18px] text-sy-accent transition-transform group-hover:translate-x-0.5"
                        />
                      </Link>
                    </div>
                  </div>

                  {latestThumb && (
                    <Link
                      href={`/blog/${latest.slug}`}
                      className={cn(
                        "relative block aspect-[16/10] w-full overflow-hidden border border-sy-hairline bg-sy-surface",
                        linkFocus
                      )}
                    >
                      <Image
                        src={latestThumb}
                        alt={latest.title}
                        fill
                        sizes="(min-width: 1024px) 420px, 100vw"
                        className="object-cover"
                        priority
                      />
                    </Link>
                  )}
                </article>

                {/* Archive rows */}
                {rest.length > 0 && (
                  <div className="mt-10">
                    <h2 className="mb-3 font-mono text-mono-caps uppercase text-sy-muted">
                      {t("archiveHead")}
                    </h2>
                    <ul className="border-t border-sy-hairline">
                      {rest.map((post) => {
                        const thumb = blogThumbnailUrl(post.thumbnail);
                        return (
                          <li key={post.slug}>
                            <Link
                              href={`/blog/${post.slug}`}
                              className={cn(
                                "group grid min-h-14 grid-cols-[1fr_24px] items-center gap-x-5 gap-y-2 border-b border-sy-hairline py-3 text-sy-ink transition-colors hover:bg-sy-wash min-[768px]:grid-cols-[110px_80px_1fr_24px]",
                                linkFocus
                              )}
                            >
                              <time
                                dateTime={post.created_at}
                                className="font-mono text-mono-data text-sy-muted"
                              >
                                {formatIsoDate(post.created_at)}
                              </time>
                              <span className="hidden min-[768px]:block">
                                {thumb ? (
                                  <span className="relative block aspect-[16/10] w-20 overflow-hidden border border-sy-hairline bg-sy-surface">
                                    <Image
                                      src={thumb}
                                      alt=""
                                      fill
                                      sizes="80px"
                                      className="object-cover"
                                    />
                                  </span>
                                ) : (
                                  <span className="block aspect-[16/10] w-20 border border-sy-hairline bg-sy-surface" />
                                )}
                              </span>
                              <span className="col-start-1 row-start-2 text-body-s text-sy-ink min-[768px]:col-start-3 min-[768px]:row-start-1">
                                {post.title}
                              </span>
                              <span className="col-start-2 row-span-2 row-start-1 flex size-6 items-center justify-center min-[768px]:col-start-4 min-[768px]:row-span-1">
                                <ArrowRight
                                  aria-hidden
                                  className="size-[18px] text-sy-accent transition-transform group-hover:translate-x-0.5"
                                />
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        </Screen>
      </main>
      <Footer />
      <Motion />
    </div>
  );
}
