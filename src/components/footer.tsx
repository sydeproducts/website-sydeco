"use client";

import { Facebook, Twitter, Instagram, Linkedin } from "lucide-react";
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

  const socialVariants = {
    hidden: { opacity: 0, scale: 0 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.4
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
        {/* Social Media Icons */}
        <motion.div
          className="flex justify-center space-x-6 mb-8"
          variants={containerVariants}
        >
          {[
            { icon: Facebook, label: "Facebook", href: "https://web.facebook.com/ssp.sydeco" },
            { icon: Twitter, label: "Twitter", href: "https://x.com/sspsydecoid" },
            { icon: Instagram, label: "Instagram", href: "https://www.instagram.com/sydeco_/" },
            { icon: Linkedin, label: "LinkedIn", href: "https://www.linkedin.com/company/pt-sydeco/?lipi=urn%3Ali%3Apage%3Ad_flagship3_search_srp_all%3BGYc7eWKQRUaIuB6Anw%2FbZA%3D%3D" }
          ].map((social, index) => {
            const IconComponent = social.icon;
            return (
              <motion.a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all duration-300 group"
                variants={socialVariants}
                custom={index}
                whileHover={{
                  scale: 1.2,
                  rotate: 360,
                  backgroundColor: "rgba(249, 115, 22, 0.2)"
                }}
                whileTap={{ scale: 0.9 }}
              >
                <IconComponent className="h-5 w-5 text-gray-300 group-hover:text-white" />
              </motion.a>
            );
          })}
        </motion.div>

        {/* Footer Links */}
        <motion.div
          className="flex flex-wrap justify-center items-center space-x-8 mb-8 text-sm text-gray-400"
          variants={itemVariants}
        >
          <motion.a
            href="/privacy-policy"
            className="hover:text-white transition-colors cursor-pointer"
            whileHover={{ scale: 1.05, color: "#f97316" }}
            variants={itemVariants}
          >
            {t('footer.privacyPolicy')}
          </motion.a>
          <span className="text-gray-600">•</span>
          <motion.a
            href="/terms-of-use"
            className="hover:text-white transition-colors cursor-pointer"
            whileHover={{ scale: 1.05, color: "#f97316" }}
            variants={itemVariants}
          >
            {t('footer.termsConditions')}
          </motion.a>
          <span className="text-gray-600">•</span>
          <motion.a
            href="/license"
            className="hover:text-white transition-colors cursor-pointer"
            whileHover={{ scale: 1.05, color: "#f97316" }}
            variants={itemVariants}
          >
            {t('footer.license')}
          </motion.a>
        </motion.div>

        {/* Company Info */}
        <motion.div className="text-center" variants={itemVariants}>
          <motion.div
            className="text-2xl font-bold mb-2"
            whileHover={{ scale: 1.1, color: "#f97316" }}
            transition={{ duration: 0.3 }}
          >
            {t('footer.company')}
          </motion.div>
          <motion.div
            className="text-gray-400 text-sm"
            variants={itemVariants}
          >
            {t('footer.copyright', { year: new Date().getFullYear() })}
          </motion.div>
        </motion.div>
      </div>
    </motion.footer>
  );
}
