import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

export const metadata: Metadata = {
  title: "PT. Sydeco - Trusted Security Solutions",
  description: "PT. Sydeco as a trusted security solutions provider, we offer a wide range of security solutions to protect your digital assets from evolving cyber threats.",
};

const font = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
}); 

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${font.variable} ${fontMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
