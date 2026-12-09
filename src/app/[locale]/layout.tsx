import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import AuthProvider from "@/components/auth-provider";
import { CartProvider } from "@/components/cart-provider";
import { Instrument_Sans, DM_Mono } from "next/font/google";
import { routing } from "@/i18n/routing";
import { MotionRoot } from "@/components/motion-root";
import { EngineLayers } from "@/components/engine-layers";
import { DEFAULT_DESCRIPTION, FLAGS_SCRIPT, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const localeMeta: Record<string, { title: string; description: string; skip: string }> = {
  en: {
    title: `${SITE_NAME} | Sovereign Cyber Defense and AI`,
    description: DEFAULT_DESCRIPTION,
    skip: "Skip to content",
  },
  fr: {
    title: `${SITE_NAME} | Cyberdéfense Souveraine et IA`,
    description:
      "Pare-feu souverains, stockage cloud privé et IA documentaire sur site conçus en Indonésie pour les institutions, banques, hôpitaux et États.",
    skip: "Aller au contenu",
  },
  id: {
    title: `${SITE_NAME} | Pertahanan Siber Berdaulat dan AI`,
    description:
      "Firewall berdaulat, penyimpanan cloud privat, dan AI dokumen on-premise yang dibangun di Indonesia untuk institusi, bank, rumah sakit, dan pemerintah.",
    skip: "Lewati ke konten",
  },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const copy = localeMeta[locale] ?? localeMeta.en;
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: copy.title,
      template: `%s | ${SITE_NAME}`,
    },
    description: copy.description,
    alternates: {
      canonical: "./",
    },
    icons: {
      icon: [
        { url: "/icon.png", type: "image/png", sizes: "192x192" },
        { url: "/favicon.ico", sizes: "any" },
      ],
      apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: copy.title,
      description: copy.description,
      images: [
        {
          url: "/og.png",
          width: 1200,
          height: 630,
          alt: copy.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.description,
      images: ["/og.png"],
    },
  };
}

const font = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const fontMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "PT SYDECO",
  url: SITE_URL,
  email: "support@sydeco.co.id",
  foundingDate: "2013",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Yogyakarta",
    addressCountry: "ID",
  },
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "en" | "fr" | "id")) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const skipLabel = (localeMeta[locale] ?? localeMeta.en).skip;

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${font.variable} ${fontMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: FLAGS_SCRIPT }} />
      </head>
      <body className="antialiased">
        <a href="#main" className="skip-link">
          {skipLabel}
        </a>
        <EngineLayers />
        <NextIntlClientProvider messages={messages}>
          <AuthProvider>
            <CartProvider>{children}</CartProvider>
          </AuthProvider>
        </NextIntlClientProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <MotionRoot />
      </body>
    </html>
  );
}
