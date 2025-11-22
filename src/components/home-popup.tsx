"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Link } from "@/i18n/navigation";

const STORAGE_KEY = "sydeco-home-popup-seen";

export default function HomePopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const hasSeenPopup = localStorage.getItem(STORAGE_KEY);

    if (!hasSeenPopup) {
      setOpen(true);
      localStorage.setItem(STORAGE_KEY, "true");
    }
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
      <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="absolute right-4 top-4 z-10 rounded-full bg-white/80 p-2 text-gray-700 shadow-md transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:bg-gray-800/80 dark:text-gray-200"
          aria-label="Close promotion"
        >
          <X className="h-5 w-5" />
        </button>

        <Link
          href="/products"
          className="relative block aspect-[16/9] w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500"
          onClick={() => setOpen(false)}
        >
          <Image
            src="/Blue and Black Modern Cyber Security Presentation - Sydedotco.jpg"
            alt="Sydeco security presentation"
            fill
            priority
            sizes="(min-width: 1280px) 900px, (min-width: 768px) 80vw, 90vw"
            className="object-contain"
          />
          <span className="sr-only">Lihat produk Sydeco</span>
        </Link>
      </div>
    </div>
  );
}
