import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';
import { Poppins } from 'next/font/google';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
// Fetch detail from external API
import { CalendarDays, Clock, ArrowLeft, Share2 } from 'lucide-react';
import '@/styles/blog.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

interface BlogPostPageProps {
  // Next 15 passes route params as a Promise. Declaring them synchronously makes
  // the page fail the generated `PageProps` constraint, which only surfaces in a
  // webpack build (`next build` without --turbopack).
  params: Promise<{ slug: string }>;
}

// No static params; page is generated dynamically

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const res = await fetch(`https://blog.ritapi.io/api/blogs/${encodeURIComponent(slug)}`, { next: { revalidate: 300 } });
    if (!res.ok) return { title: 'Post Not Found | Sydeco Blog' };
    const json = await res.json();
    const post = json?.data as { title: string; thumbnail: string; content: string } | undefined;
    if (!post) return { title: 'Post Not Found | Sydeco Blog' };
    const desc = post.content?.slice(0, 150);
    return {
      title: `${post.title} | Sydeco Blog`,
      description: desc,
      openGraph: {
        title: post.title,
        description: desc,
        images: [post.thumbnail],
        type: 'article',
      },
    };
  } catch {
    return { title: 'Post Not Found | Sydeco Blog' };
  }
}

async function fetchDetail(slug: string) {
  try {
    const res = await fetch(`https://blog.ritapi.io/api/blogs/${encodeURIComponent(slug)}`, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data as {
      title: string;
      slug: string;
      writer: string;
      thumbnail: string;
      content: string;
      lang: string;
      created_at: string;
    } | null;
  } catch {
    return null;
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await fetchDetail(slug);
  if (!post) {
    notFound();
  }

  return (
    <div className="font-sans">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-12 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 overflow-hidden">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24 relative z-10">
          <div className="max-w-4xl mx-auto">
            {/* Back Navigation */}
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors mb-8"
            >
              <ArrowLeft size={16} />
              Back to Blog
            </Link>

            {/* Article Header */}
            <div className="mb-8">
              <div className="flex flex-wrap items-center gap-4 mb-4">
                <Badge variant="outline" className="text-blue-600 border-blue-600">
                  {post.lang.toUpperCase()}
                </Badge>
              </div>

              <h1 className={`${poppins.className} text-3xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight`}>
                {post.title}
              </h1>

              {/* Author and Meta Information */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 py-6 border-t border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-4">
                  <Image src={"/person/sydney-guy.png"} alt={post.writer} width={48} height={48} className="rounded-full" />
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{post.writer}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">&nbsp;</p>
                  </div>
                </div>

                <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center gap-1">
                    <CalendarDays size={16} />
                    <span>{new Date(post.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={16} />
                    <span>~5 min read</span>
                  </div>
                  <button className="flex items-center gap-1 hover:text-blue-600 transition-colors">
                    <Share2 size={16} />
                    <span>Share</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {post.thumbnail && (
      <section className="relative mb-12">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="max-w-4xl mx-auto">
          <div className="relative h-64 md:h-96 rounded-xl overflow-hidden shadow-2xl">
                {post.thumbnail ? (
                  <Image
                    src={"https://blog.ritapi.io/storage/" + post.thumbnail}
                    alt={post.title}
                    fill
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                    <svg
                      width="120"
                      height="120"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="text-white opacity-80"
                    >
                      <path
                        d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <polyline
                        points="14,2 14,8 20,8"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <line
                        x1="16"
                        y1="13"
                        x2="8"
                        y2="13"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <line
                        x1="16"
                        y1="17"
                        x2="8"
                        y2="17"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <polyline
                        points="10,9 9,9 8,9"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          </div>
          </div>
        </div>
      </section>
      )}
      {/* Article Content */}
      <section className="mb-16">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="max-w-4xl mx-auto">
          <div className="prose prose-lg prose-gray max-w-none">
            <div
              className="article-content"
              dangerouslySetInnerHTML={{ 
                __html: post.content
                  .replace(/\n\n/g, '</p><p>')
                  .replace(/^(.+)$/gm, '<p>$1</p>')
                  .replace(/^# (.+)/gm, '<h1>$1</h1>')
                  .replace(/^## (.+)/gm, '<h2>$1</h2>')
                  .replace(/^### (.+)/gm, '<h3>$1</h3>')
                  .replace(/^#### (.+)/gm, '<h4>$1</h4>')
                  .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                  .replace(/\*(.*?)\*/g, '<em>$1</em>')
                  .replace(/`(.*?)`/g, '<code>$1</code>')
                  .replace(/- (.+)/g, '<li>$1</li>')
                  .replace(/(<li>[\s\S]*?<\/li>)/g, '<ul>$1</ul>')
                  .replace(/<p><\/p>/g, '')
                  .replace(/<p>(<h[1-6]>)/g, '$1')
                  .replace(/(<\/h[1-6]>)<\/p>/g, '$1')
                  .replace(/<p>(<ul>)/g, '$1')
                  .replace(/(<\/ul>)<\/p>/g, '$1')
              }}
            />
          </div>

            {/* No tags available from API */}
          </div>
        </div>
      </section>

      {/* Author Bio */}
      <section className="mb-16">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="max-w-4xl mx-auto">
          <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-50 to-purple-50">
            <CardContent className="p-8">
              <div className="flex flex-col sm:flex-row gap-6">
                <Image
                    src={"/person/sydney-guy.png"}
                    alt={post.writer}
                  width={80}
                  height={80}
                  className="rounded-full mx-auto sm:mx-0"
                />
                <div className="text-center sm:text-left">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                      About {post.writer}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                      &nbsp;
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          </div>
        </div>
      </section>

      {/* Related Posts removed (not available from API) */}

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Transform Your Business?
          </h2>
          <p className="text-blue-100 mb-8 text-lg">
            Let&apos;s discuss how our solutions can help you achieve your goals.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/services"
              className="px-8 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
            >
              Our Services
            </Link>
            <Link
              href="/about"
              className="px-8 py-3 border border-white text-white font-semibold rounded-lg hover:bg-white hover:text-blue-600 transition-colors"
            >
              Learn More
            </Link>
          </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
