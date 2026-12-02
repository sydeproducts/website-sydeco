"use client";

import { Poppins } from "next/font/google";
import { motion } from "framer-motion";
import { ShoppingCart, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import AddToCartButton from "@/components/add-to-cart-button";
import { getCheckoutPlan, getDefaultCheckoutPlan } from "@/data/commerce-plans";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export interface ProductCtaSectionProps {
  /** Product slug used for checkout. */
  slug: string;
  /** Product display name, interpolated into the description. */
  productName: string;
  /** Plan code to purchase. Defaults to the product's first plan. */
  planCode?: string;
  /** Optional override for the heading. */
  title?: string;
  /** Optional override for the description. */
  description?: string;
  /** Optional override for the buy button label. */
  buyLabel?: string;
  /** Optional override for the help line. Accepts JSX for inline emphasis. */
  helpText?: React.ReactNode;
  /** Tailwind gradient classes for the section background. */
  gradient?: string;
  /** Optional ref forwarded from the parent for scroll-triggered animation. */
  sectionRef?: React.RefObject<HTMLElement | null>;
  /** Whether the section is in view (drives the animation). */
  inView?: boolean;
}

/**
 * Shared "Ready to Get Started?" call-to-action used by the dedicated product
 * pages. Renders a working Buy Now button when the product has a checkout plan,
 * and falls back to a contact link otherwise so the page never shows a button
 * that would fail with a 404 from /api/checkout.
 */
export default function ProductCtaSection({
  slug,
  productName,
  planCode,
  title,
  description,
  buyLabel,
  helpText,
  gradient = "from-blue-500 to-red-600",
  sectionRef,
  inView = true,
}: ProductCtaSectionProps) {
  const plan = planCode
    ? getCheckoutPlan(slug, planCode)
    : getDefaultCheckoutPlan(slug);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.6, staggerChildren: 0.15 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <motion.section
      ref={sectionRef}
      className={`py-20 bg-gradient-to-br ${gradient}`}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      variants={containerVariants}
    >
      <div className="container mx-auto px-8 lg:px-16 xl:px-24">
        <div className="text-center max-w-4xl mx-auto">
          <motion.h2
            className={`${poppins.className} text-4xl lg:text-5xl font-bold text-white mb-6`}
            variants={itemVariants}
          >
            {title ?? "Ready to Get Started?"}
          </motion.h2>

          <motion.p
            className="text-xl text-blue-100 mb-8 leading-relaxed"
            variants={itemVariants}
          >
            {description ??
              `Join thousands of organizations who trust ${productName} to protect their critical assets.`}
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center"
            variants={itemVariants}
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              {plan ? (
                <AddToCartButton
                  slug={slug}
                  planCode={plan.code}
                  label={buyLabel ?? "Add to cart"}
                />
              ) : (
                <Button
                  asChild
                  size="lg"
                  className="bg-white text-blue-500 hover:bg-gray-50 px-8 py-6 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300"
                >
                  <a
                    href="https://sydeco.taplink.id/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Contact Us
                    <Zap className="ml-2 h-5 w-5" />
                  </a>
                </Button>
              )}
            </motion.div>
          </motion.div>

          <motion.div
            className="mt-12 pt-8 border-t border-white/20"
            variants={itemVariants}
          >
            <p className="text-blue-100 text-sm">
              {helpText ?? (
                <>
                  Need help choosing the right plan?{" "}
                  <span className="text-white font-semibold">
                    Contact our experts
                  </span>{" "}
                  for a personalized consultation.
                </>
              )}
            </p>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}

/** Small helper so callers can render the cart icon consistently. */
export function CartIcon() {
  return <ShoppingCart className="mr-2 h-5 w-5" />;
}
