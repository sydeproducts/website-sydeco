"use client";

import { useTranslations } from "next-intl";
import { Phone, Mail, Calendar, Play } from "lucide-react";

export default function TopBanner() {
  const t = useTranslations("homeRedesign.topBanner");

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-gray-900 via-blue-950 to-gray-900 text-white text-xs border-b border-white/10 shadow-sm backdrop-blur-md bg-opacity-95">
      <div className="container mx-auto px-8 lg:px-16 xl:px-24 h-9 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-blue-400 font-medium">
          <Calendar className="w-3.5 h-3.5" />
          <span>{t("trial")}</span>
        </div>
        <div className="flex items-center gap-6">
          <a
            href="https://sydeco.taplink.id/"
            className="flex items-center gap-1 hover:text-blue-400 transition-colors duration-200"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>{t("requestDemo")}</span>
          </a>
          <a
            href="https://sydeco.taplink.id/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-blue-400 transition-colors duration-200"
          >
            <Phone className="w-3 h-3" />
            <span>{t("whatsapp")}</span>
          </a>
          <a
            href="mailto:support@sydeco.co.id"
            className="flex items-center gap-1 hover:text-blue-400 transition-colors duration-200"
          >
            <Mail className="w-3 h-3" />
            <span>{t("email")}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
