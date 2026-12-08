import { setRequestLocale } from "next-intl/server";

import Footer from "@/components/footer";
import { Screen } from "@/components/home/screen";
import Navbar from "@/components/navbar";
import { BlogFeed } from "./blog-feed";

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="font-sans">
      <Navbar />
      <main id="main" tabIndex={-1}>
        <Screen>
          <BlogFeed />
        </Screen>
      </main>
      <Footer />
    </div>
  );
}
