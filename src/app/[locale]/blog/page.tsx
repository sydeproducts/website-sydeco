"use client";


import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';
import { Poppins } from 'next/font/google';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { CalendarDays, Clock } from 'lucide-react';



const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

type ApiBlog = {
  id: number;
  title: string;
  slug: string;
  lang: string;
  writer: string;
  thumbnail: string;
  content: string;
  created_at: string;
};

export default function BlogPage() {
  const heroRef = useRef(null);
  const featuredRef = useRef(null);
  const allPostsRef = useRef(null);

  const heroInView = useInView(heroRef, { once: true, margin: '-100px' });
  const featuredInView = useInView(featuredRef, { once: true, margin: '-100px' });
  const allPostsInView = useInView(allPostsRef, { once: true, margin: '-100px' });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.6, staggerChildren: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } },
  };

  const params = useParams<{ locale: string }>();
  const [posts, setPosts] = useState<ApiBlog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const controller = new AbortController();
    const lang = params?.locale?.toString() || '';
    const fetchBlogs = async () => {
      try {
        setLoading(true);
        const query = new URLSearchParams({ page: '1', perpage: '10', lang });
        const res = await fetch(`/api/blogs?${query.toString()}`, { signal: controller.signal });
        const json = await res.json();
        setPosts(json?.data ?? []);
      } catch (e: unknown) {
        if (typeof e === 'object' && e && 'name' in e && (e as { name?: string }).name !== 'AbortError') {
          console.error(e);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
    return () => controller.abort();
  }, [params?.locale]);

  const featured = useMemo(() => posts.slice(0, 2), [posts]);
  const all = posts;
  const categories = useMemo(() => ['All'], []);

  return (
    <div className="font-sans">
      <Navbar />

      {/* Hero Section */}
      <motion.section
        ref={heroRef}
        className="relative pt-32 pb-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 overflow-hidden"
        initial="hidden"
        animate={heroInView ? 'visible' : 'hidden'}
        variants={containerVariants}
      >
        <div className="absolute inset-0 opacity-5">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
            }}
          />
        </div>

        <div className="container mx-auto px-8 lg:px-16 xl:px-24 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div variants={itemVariants}>
              <Badge variant="secondary" className="w-fit mb-6">
                <span className="text-blue-500 font-semibold">Our Blog</span>
              </Badge>
            </motion.div>

            <motion.h1
              className={`${poppins.className} text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight`}
              variants={itemVariants}
            >
              Insights &
              <br />
              <motion.span
                className="text-blue-500"
                initial={{ scale: 1 }}
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                Thought Leadership
              </motion.span>
            </motion.h1>

            <motion.p
              className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl mx-auto"
              variants={itemVariants}
            >
              Explore the latest trends in technology, cybersecurity, and digital transformation from our experts.
            </motion.p>
          </div>
        </div>
      </motion.section>

      {/* Featured Posts */}
      <motion.section
        ref={featuredRef}
        className="py-20 bg-white dark:bg-gray-900"
        initial="hidden"
        animate={featuredInView ? 'visible' : 'hidden'}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <motion.div className="text-center mb-16" variants={itemVariants}>
            <motion.h2
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
              variants={itemVariants}
            >
              Featured Posts
            </motion.h2>
            <motion.p
              className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto"
              variants={itemVariants}
            >
              Curated highlights from our latest publications and research.
            </motion.p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8">
            {featured.map((post) => (
              <motion.div
                key={post.slug}
                variants={cardVariants}
                whileHover={{ scale: 1.02, y: -5, transition: { duration: 0.3 } }}
              >
                <Link href={`/blog/${post.slug}`}>
                  <Card className="relative overflow-hidden hover:shadow-xl transition-all duration-300 group h-full cursor-pointer">
                    <div className="relative h-64 overflow-hidden">
                      {post.thumbnail ? (
                        <Image
                          src={post.thumbnail}
                          alt={post.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                          <svg
                            width="100"
                            height="100"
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
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                      <div className="absolute top-4 left-4">
                        <Badge variant="secondary" className="bg-white/90 text-gray-900">
                          Featured
                        </Badge>
                      </div>
                    </div>
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                        <div className="flex items-center gap-1">
                          <CalendarDays size={16} />
                          <span>{new Date(post.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock size={16} />
                          <span>~5 min read</span>
                        </div>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-blue-600 transition-colors">
                        {post.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">
                        {post.content?.slice(0, 140)}...
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Image src={"/person/sydney-guy.png"} alt={post.writer} width={32} height={32} className="rounded-full" />
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{post.writer}</span>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {post.lang.toUpperCase()}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* All Posts */}
      <motion.section
        ref={allPostsRef}
        className="py-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800"
        initial="hidden"
        animate={allPostsInView ? 'visible' : 'hidden'}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Categories Sidebar */}
            <motion.div className="lg:w-64 space-y-4" variants={itemVariants}>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Categories</h3>
              <div className="space-y-2">
                {categories.map((category) => (
                  <button
                    key={category}
                    className="block w-full text-left px-4 py-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-white hover:shadow-sm dark:hover:bg-gray-800 transition-all duration-200"
                  >
                    {category}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Posts Grid */}
            <div className="flex-1">
              <motion.h2 className={`${poppins.className} text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-8`} variants={itemVariants}>
                All Posts
              </motion.h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {loading && (
                  <div className="text-gray-500">Loading...</div>
                )}
                {!loading && all.map((post) => (
                  <motion.div
                    key={post.slug}
                    variants={cardVariants}
                    whileHover={{ scale: 1.02, y: -5, transition: { duration: 0.3 } }}
                  >
                    <Link href={`/blog/${post.slug}`}>
                      <Card className="group overflow-hidden hover:shadow-xl transition-all duration-300 bg-white dark:bg-gray-900 border-0 h-full cursor-pointer">
                        <div className="relative h-48 overflow-hidden">
                          {post.thumbnail ? (
                            <Image
                              src={post.thumbnail}
                              alt={post.title}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                              <svg
                                width="80"
                                height="80"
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
                          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                        </div>
                        <CardContent className="p-6">
                          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-3">
                            <div className="flex items-center gap-1">
                              <CalendarDays size={14} />
                              <span>{new Date(post.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock size={14} />
                              <span>~5 min</span>
                            </div>
                          </div>
                          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 transition-colors">
                            {post.title}
                          </h3>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Image src={"/person/sydney-guy.png"} alt={post.writer} width={24} height={24} className="rounded-full" />
                              <span className="text-xs text-gray-600 dark:text-gray-300">{post.writer}</span>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {post.lang.toUpperCase()}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* CTA / Newsletter Section */}
      <motion.section
        className="py-20 bg-white dark:bg-gray-900"
        initial="hidden"
        animate={allPostsInView ? 'visible' : 'hidden'}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="text-center max-w-4xl mx-auto">
            <motion.h2
              className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
              variants={itemVariants}
            >
              Stay Updated
            </motion.h2>
            <motion.p
              className="text-xl text-gray-600 dark:text-gray-300 mb-8 leading-relaxed"
              variants={itemVariants}
            >
              Subscribe to our newsletter to get the latest insights delivered to your inbox.
            </motion.p>
            <motion.div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto" variants={itemVariants}>
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-300 focus:outline-none"
              />
              <button className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition-colors">
                Subscribe
              </button>
            </motion.div>
          </div>
        </div>
      </motion.section>

      <Footer />
    </div>
  );
}
