"use client";

import { Facebook, Twitter, Instagram, Linkedin } from "lucide-react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";

export default function Footer() {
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
        duration: 0.5,
        ease: [0.25, 0.1, 0.25, 1]
      }
    }
  };

  const socialVariants = {
    hidden: { opacity: 0, scale: 0 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.4,
        ease: [0.68, -0.55, 0.265, 1.55]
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
            { icon: Facebook, label: "Facebook" },
            { icon: Twitter, label: "Twitter" },
            { icon: Instagram, label: "Instagram" },
            { icon: Linkedin, label: "LinkedIn" }
          ].map((social, index) => {
            const IconComponent = social.icon;
            return (
              <motion.button
                key={social.label}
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
              </motion.button>
            );
          })}
        </motion.div>

        {/* Footer Links */}
        <motion.div
          className="flex flex-wrap justify-center items-center space-x-8 mb-8 text-sm text-gray-400"
          variants={itemVariants}
        >
          {[
            "© Copyright 2024. All Rights Reserved",
            "Privacy Policy",
            "Terms & Conditions",
            "Support"
          ].map((link, index) => (
            <motion.span
              key={link}
              className="hover:text-white transition-colors cursor-pointer"
              whileHover={{ scale: 1.05, color: "#f97316" }}
              variants={itemVariants}
            >
              {link}
              {index < 3 && <span className="text-gray-600 ml-8">•</span>}
            </motion.span>
          ))}
        </motion.div>

        {/* Company Info */}
        <motion.div className="text-center" variants={itemVariants}>
          <motion.div
            className="text-2xl font-bold mb-2"
            whileHover={{ scale: 1.1, color: "#f97316" }}
            transition={{ duration: 0.3 }}
          >
            PT. Sydeco
          </motion.div>
          <motion.div
            className="text-gray-400 text-sm"
            variants={itemVariants}
          >
            Excellence in Cybersecurity Solutions
          </motion.div>
        </motion.div>
      </div>
    </motion.footer>
  );
}
