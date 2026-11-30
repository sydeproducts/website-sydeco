import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Field Notes",
  description:
    "Engineering notes, cybersecurity analysis, and digital sovereignty dispatches from PT Sydeco.",
});

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
