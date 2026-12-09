import { cache } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import Footer from "@/components/footer";
import Navbar from "@/components/navbar";
import { Link } from "@/i18n/navigation";
import {
  blogThumbnailUrl,
  formatIsoDate,
  renderBlogHtml,
  writerPortrait,
  type ApiBlog,
} from "@/lib/blog";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";
import "@/styles/blog.css";

interface BlogPostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

const SLUG_RE = /^[a-zA-Z0-9_-]{1,200}$/;

const fetchDetail = cache(async (slug: string): Promise<ApiBlog | null> => {
  if (!SLUG_RE.test(slug)) return null;
  try {
    const res = await fetch(
      `https://blog.ritapi.io/api/blogs/${encodeURIComponent(slug)}`,
      {
        next: { revalidate: 300 },
        signal: AbortSignal.timeout(8_000),
      }
    );
    const contentType = res.headers.get("content-type") ?? "";
    if (!res.ok || !contentType.includes("application/json")) return null;
    const json = await res.json();
    return (json?.data as ApiBlog) ?? null;
  } catch {
    return null;
  }
});

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchDetail(slug);
  if (!post) return { title: "Post Not Found | Sydeco Blog" };
  const desc = post.content?.slice(0, 150);
  const safeThumb = blogThumbnailUrl(post.thumbnail);
  return {
    title: `${post.title} | Sydeco Blog`,
    description: desc,
    openGraph: {
      title: post.title,
      description: desc,
      images: safeThumb ? [safeThumb] : undefined,
      type: "article",
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await fetchDetail(slug);
  if (!post) notFound();

  const html = renderBlogHtml(post.content);
  const thumbnailUrl = blogThumbnailUrl(post.thumbnail);
  const portrait = writerPortrait(post.writer);

  return (
    <div className="font-sans">
      <Navbar />
      <main id="main" tabIndex={-1}>
        <article className="mx-auto max-w-[1440px] pt-10 pb-24 wrap-pad">
          <div className="max-w-[68ch]">
            <Link
              href="/blog"
              className={cn(
                "inline-flex h-11 items-center gap-2 font-mono text-mono-label uppercase text-sy-muted hover:text-sy-ink hover:underline underline-offset-4",
                linkFocus
              )}
            >
              <ArrowLeft aria-hidden className="size-4 text-sy-accent" />
              Back to Field notes
            </Link>

            <h1 className="mt-6 text-h2 text-sy-ink">{post.title}</h1>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-b border-sy-hairline py-4 font-mono text-mono-data text-sy-muted">
              <div className="flex items-center gap-3">
                <div className="relative size-10 shrink-0 overflow-hidden border border-sy-hairline bg-sy-paper">
                  <Image
                    src={portrait}
                    alt={post.writer}
                    fill
                    sizes="40px"
                    className="object-cover object-top"
                  />
                </div>
                <span className="text-sy-ink">{post.writer}</span>
              </div>
              <span className="rounded-chip bg-sy-surface px-2 py-0.5 text-mono-chip uppercase text-sy-ink">
                {post.lang}
              </span>
              <time dateTime={post.created_at}>{formatIsoDate(post.created_at)}</time>
            </div>

            {thumbnailUrl && (
              <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden border border-sy-hairline bg-sy-paper">
                <Image
                  src={thumbnailUrl}
                  alt={post.title}
                  fill
                  sizes="(min-width: 768px) 680px, 100vw"
                  className="object-cover"
                  priority
                />
              </div>
            )}

            <div
              className="article-content mt-10 text-body text-sy-ink"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
