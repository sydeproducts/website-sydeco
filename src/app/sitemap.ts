import type { MetadataRoute } from "next";
import { getAllProducts } from "@/data/products";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site";

const staticRoutes = [
  "",
  "/about",
  "/products",
  "/services",
  "/ai-doctrine",
  "/ai-doctrine/foundational-doctrine-constitution-new-intelligences-en",
  "/ai-doctrine/constitution-nouvelles-intelligences-fr",
  "/blog",
  "/demo",
  "/landing",
  "/license",
  "/privacy-policy",
  "/terms-of-use",
  "/products/mini-fw-ai",
  "/products/riskipso",
  "/products/contract-risk-analyzer",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  const productSlugs = getAllProducts()
    .map((p) => p.slug)
    .filter((slug) => !["mini-fw-ai", "riskipso", "contract-risk-analyzer"].includes(slug));

  for (const locale of routing.locales) {
    for (const route of staticRoutes) {
      entries.push({
        url: `${SITE_URL}/${locale}${route}`,
      });
    }
    for (const slug of productSlugs) {
      entries.push({
        url: `${SITE_URL}/${locale}/products/${slug}`,
      });
    }
  }
  return entries;
}
