"use client";

import { useTranslations } from 'next-intl';
import { AnimatedCTAButton } from "@/components/dynamic-cta-button";
import { getCTAConfig } from "@/data/cta-config";

// Example component showing how to use dynamic CTA buttons
export default function CTAExample() {
  const t = useTranslations();

  return (
    <div className="space-y-4 p-6">
      <h3 className="text-xl font-semibold">Dynamic CTA Button Examples</h3>
      
      {/* Hero CTAs */}
      <div className="space-y-2">
        <h4 className="font-medium">Hero Section CTAs:</h4>
        <div className="flex flex-wrap gap-2">
          <AnimatedCTAButton
            {...getCTAConfig('hero', 'primary', t)}
          />
          <AnimatedCTAButton
            {...getCTAConfig('hero', 'secondary', t)}
          />
          <AnimatedCTAButton
            {...getCTAConfig('hero', 'contact', t)}
          />
          <AnimatedCTAButton
            {...getCTAConfig('hero', 'demo', t)}
          />
        </div>
      </div>

      {/* Services CTAs */}
      <div className="space-y-2">
        <h4 className="font-medium">Services Section CTAs:</h4>
        <div className="flex flex-wrap gap-2">
          <AnimatedCTAButton
            {...getCTAConfig('services', 'getStarted', t)}
          />
          <AnimatedCTAButton
            {...getCTAConfig('services', 'learnMore', t)}
          />
        </div>
      </div>

      {/* Products CTAs */}
      <div className="space-y-2">
        <h4 className="font-medium">Products Section CTAs:</h4>
        <div className="flex flex-wrap gap-2">
          <AnimatedCTAButton
            {...getCTAConfig('products', 'requestDemo', t)}
          />
          <AnimatedCTAButton
            {...getCTAConfig('products', 'viewDetails', t)}
          />
        </div>
      </div>

      {/* Contact CTAs */}
      <div className="space-y-2">
        <h4 className="font-medium">Contact Section CTAs:</h4>
        <div className="flex flex-wrap gap-2">
          <AnimatedCTAButton
            {...getCTAConfig('contact', 'sendMessage', t)}
          />
          <AnimatedCTAButton
            {...getCTAConfig('contact', 'callUs', t)}
          />
        </div>
      </div>
    </div>
  );
}
