"use client";

import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { whatsappHref } from "@/i18n/locale";

/** External WhatsApp sales CTA prefilled with the product name in the active locale. */
export function WhatsappSalesButton({ productName }: { productName: string }) {
  const locale = useLocale();
  const t = useTranslations("productDetail");

  return (
    <Button asChild variant="outline">
      <a
        href={whatsappHref(productName, locale)}
        target="_blank"
        rel="noopener noreferrer"
      >
        {t("whatsappSales")}
      </a>
    </Button>
  );
}
