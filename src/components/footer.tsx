"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useTranslations } from 'next-intl';

export default function Footer() {
  const t = useTranslations();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5
      }
    }
  };

  return (
    <motion.footer
      ref={ref}
      className="bg-gray-900 dark:bg-black text-white py-12"
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={containerVariants}
    >
      <div className="container mx-auto px-8 lg:px-16 xl:px-24">
        {/* Social Media Text Links */}
        <motion.div
          className="flex flex-wrap justify-center items-center gap-x-6 gap-y-2 mb-8 text-sm text-gray-400"
          variants={itemVariants}
        >
          {[
            { label: "Facebook", href: "https://web.facebook.com/ssp.sydeco" },
            { label: "Twitter", href: "https://x.com/sspsydecoid" },
            { label: "Instagram", href: "https://www.instagram.com/sydeco_/" },
            { label: "LinkedIn", href: "https://www.linkedin.com/company/pt-sydeco/?lipi=urn%3Ali%3Apage%3Ad_flagship3_search_srp_all%3BGYc7eWKQRUaIuB6Anw%2FbZA%3D%3D" }
          ].map((social, index, arr) => (
            <div key={social.label} className="flex items-center gap-x-6">
              <motion.a
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors cursor-pointer"
                whileHover={{ scale: 1.05 }}
              >
                {social.label}
              </motion.a>
              {index < arr.length - 1 && <span className="text-gray-600">•</span>}
            </div>
          ))}
        </motion.div>

        {/* Bottom Bar: PT. Sydeco (Left) | Legal Links (Center) | Copyright (Right) */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 items-center justify-between pt-8 border-t border-gray-800/80 gap-4 text-sm text-gray-400"
          variants={itemVariants}
        >
          {/* Left: PT. Sydeco */}
          <div className="text-center md:text-left">
            {t('footer.company')}
          </div>

          {/* Center: Legal Links */}
          <div className="flex flex-wrap justify-center items-center gap-x-4 sm:gap-x-6">
            <motion.a
              href="/privacy-policy"
              className="hover:text-white transition-colors cursor-pointer"
              whileHover={{ scale: 1.05 }}
            >
              {t('footer.privacyPolicy')}
            </motion.a>
            <span className="text-gray-600">•</span>
            <motion.a
              href="/terms-of-use"
              className="hover:text-white transition-colors cursor-pointer"
              whileHover={{ scale: 1.05 }}
            >
              {t('footer.termsConditions')}
            </motion.a>
            <span className="text-gray-600">•</span>
            <motion.a
              href="/license"
              className="hover:text-white transition-colors cursor-pointer"
              whileHover={{ scale: 1.05 }}
            >
              {t('footer.license')}
            </motion.a>
          </div>

          {/* Right: Copyright */}
          <div className="text-center md:text-right">
            {t('footer.copyright', { year: new Date().getFullYear() })}
          </div>
        </motion.div>
      </div>
    </motion.footer>
  );
}
