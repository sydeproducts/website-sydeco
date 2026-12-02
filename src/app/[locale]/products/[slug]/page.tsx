"use client"

import { notFound } from "next/navigation";
import { Poppins } from "next/font/google";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
// import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getProductBySlug } from "@/data/products";
import type { Product } from "@/data/products";
import AddToCartButton from "@/components/add-to-cart-button";
import { getDefaultCheckoutPlan } from "@/data/commerce-plans";
import {
    CheckCircle,
    Shield,
    Zap,
    ChevronRight,
    Home
} from "lucide-react";
import { motion, useInView } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Image from "next/image";
import { useTranslations } from 'next-intl';

const poppins = Poppins({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
});

const presentationMap: Record<string, string> = {
    archangel: "/products/Archangel Presentation.pdf",
    "mini-fw-ai-establishments": "/products/MiniFW-AI_Establishments.pdf",
    "mini-fw-ai-financial": "/products/MiniFW-AI_Financial.pdf",
    "mini-fw-ai-government": "/products/MiniFW-AI_Government.pdf",
    "mini-fw-ai-hospital": "/products/MiniFW-AI_Hospitals.pdf",
    "mini-fw-ai-legal": "/products/MiniFW-AI_Legal.pdf",
    "mini-fw-ai-school": "/products/MiniFW-AI_Schools.pdf",
    "ritapi-v-sentinel": "/products/RitAPI V-Sentinel.pdf"
};

export default function ProductDetailPage() {
    const t = useTranslations();
    const params = useParams();
    const slug = params.slug as string;
    const product = getProductBySlug(slug);

    if (!product) {
        notFound();
    }

    const heroRef = useRef(null);
    const featuresRef = useRef(null);
    const specsRef = useRef(null);
    const benefitsRef = useRef(null);
    const ctaRef = useRef(null);

    const heroInView = useInView(heroRef, { once: true, margin: "-100px" });
    const featuresInView = useInView(featuresRef, { once: true, margin: "-100px" });
    const specsInView = useInView(specsRef, { once: true, margin: "-100px" });
    const benefitsInView = useInView(benefitsRef, { once: true, margin: "-100px" });
    const ctaInView = useInView(ctaRef, { once: true, margin: "-100px" });

    if (product.slug === "legal-doc-verifier") {
        return <LegalDocViewer product={product} />;
    }

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                duration: 0.6,
                staggerChildren: 0.2
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 50 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.6 }
        }
    };

    const cardVariants = {
        hidden: { opacity: 0, scale: 0.9 },
        visible: {
            opacity: 1,
            scale: 1,
            transition: { duration: 0.5 }
        }
    };

    const IconComponent = product.icon;
    const isMiniFWAI = product.slug.startsWith("mini-fw-ai");
    const hideSpecs = isMiniFWAI || product.slug === "ritapi-v-sentinel";
    const presentationUrl = presentationMap[product.slug];

    return (
        <div className="font-sans">
            <Navbar />

            {/* Breadcrumb */}
            <div className="pt-32 pb-4 bg-gray-50 dark:bg-gray-900">
                <div className="container mx-auto px-8 lg:px-16 xl:px-24">
                    <nav className="flex items-center space-x-2 text-sm">
                        <Link href="/" className="flex items-center text-gray-500 hover:text-blue-500 transition-colors">
                            <Home className="h-4 w-4 mr-1" />
                            {t('productDetail.breadcrumb.home')}
                        </Link>
                        <ChevronRight className="h-4 w-4 text-gray-400" />
                        <Link href="/products" className="text-gray-500 hover:text-blue-500 transition-colors">
                            {t('productDetail.breadcrumb.products')}
                        </Link>
                        <ChevronRight className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-900 dark:text-white font-medium">{product.name}</span>
                    </nav>
                </div>
            </div>

            {/* Hero Section */}
            <motion.section
                ref={heroRef}
                className="pb-20 bg-gray-50 dark:bg-gray-900"
                initial="hidden"
                animate={heroInView ? "visible" : "hidden"}
                variants={containerVariants}
            >
                <div className="container mx-auto px-8 lg:px-16 xl:px-24">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        {/* Product Info */}
                        <motion.div variants={itemVariants}>
                            <motion.h1
                                className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight`}
                                variants={itemVariants}
                            >
                                {product.name}
                            </motion.h1>

                            <motion.p
                                className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed mb-8"
                                variants={itemVariants}
                            >
                                {product.description}
                            </motion.p>
                        </motion.div>

                        {/* Product Image/Icon */}
                        <motion.div 
                            className="flex justify-center lg:justify-end"
                            variants={itemVariants}
                        >
                            <div className="relative w-full max-w-md lg:max-w-lg">
                                {product.useIconInsteadOfImage ? (
                                    <div className="flex items-center justify-center h-96 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 rounded-2xl shadow-2xl">
                                        <IconComponent className="h-48 w-48 text-blue-500" />
                                    </div>
                                ) : (
                                        <Image
                                            src={product.image}
                                            alt={product.name}
                                            width={600}
                                            height={600}
                                            className="w-full h-auto object-contain rounded-2xl shadow-2xl"
                                            priority
                                        />
                                )}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </motion.section>

            {presentationUrl && (
                <section className="pb-16 bg-white dark:bg-gray-900">
                    <div className="container mx-auto px-8 lg:px-16 xl:px-24 space-y-6">
                        <div>
                            <h2 className={`${poppins.className} pt-5 text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white`}>
                                {product.name} Presentation
                            </h2>
                        </div>
                        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 shadow-xl overflow-hidden">
                            <iframe
                                src={`${presentationUrl}#toolbar=0&navpanes=0&statusbar=0&scrollbar=0`}
                                className="w-full min-h-[720px]"
                                title={`${product.name} presentation`}
                                loading="lazy"
                            />
                        </div>
                    </div>
                </section>
            )}

            {/* Features Section */}
            <motion.section
                ref={featuresRef}
                className="py-20 bg-white dark:bg-gray-900"
                initial="hidden"
                animate={featuresInView ? "visible" : "hidden"}
                variants={containerVariants}
            >
                <div className="container mx-auto px-8 lg:px-16 xl:px-24">
                    <motion.div className="text-center mb-16" variants={itemVariants}>
                        <motion.h2
                            className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
                            variants={itemVariants}
                        >
                            {t('productDetail.features.title')}
                        </motion.h2>
                        <motion.p
                            className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto"
                            variants={itemVariants}
                        >
                            {t('productDetail.features.description', { productName: product.name })}
                        </motion.p>
                    </motion.div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {product.features.map((feature, index) => (
                            <motion.div
                                key={index}
                                variants={cardVariants}
                                whileHover={{ scale: 1.02, y: -5 }}
                                transition={{ duration: 0.3 }}
                                className="h-full"
                            >
                                <Card className="p-6 hover:shadow-lg transition-all duration-300 h-full min-h-[100px] flex flex-col justify-center items-center">
                                    <div className="flex items-center space-x-3 w-full">
                                        <CheckCircle className="h-6 w-6 text-green-500 flex-shrink-0" />
                                        <span className="font-medium text-gray-900 dark:text-white">{feature}</span>
                                    </div>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </motion.section>

            {/* Bundle Details Section - Only show for bundle products */}
            {product.bundledProducts && (
                <motion.section
                    className="py-20 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700"
                    initial="hidden"
                    animate={featuresInView ? "visible" : "hidden"}
                    variants={containerVariants}
                >
                    <div className="container mx-auto px-8 lg:px-16 xl:px-24">
                        <motion.div className="text-center mb-16" variants={itemVariants}>
                            <motion.h2
                                className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
                                variants={itemVariants}
                            >
                                Bundle Details
                            </motion.h2>
                            <motion.p
                                className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto"
                                variants={itemVariants}
                            >
                                This comprehensive security suite includes {product.bundledProducts.length} powerful products, each designed to protect different aspects of your digital infrastructure.
                            </motion.p>
                        </motion.div>

                        <div className="grid lg:grid-cols-2 gap-8">
                            {product.bundledProducts.map((bundledProduct, index) => (
                                <motion.div
                                    key={index}
                                    variants={cardVariants}
                                    whileHover={{ scale: 1.02, y: -5 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <Card className="p-8 hover:shadow-xl transition-all duration-300 h-full">
                                        {/* Header */}
                                        <div className="flex items-center justify-between mb-6">
                                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                                                {bundledProduct.name}
                                            </h3>
                                        </div>

                                        {/* Description */}
                                        <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
                                            {bundledProduct.description}
                                        </p>

                                        {/* Key Features */}
                                        <div className="mb-6">
                                            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Key Features:</h4>
                                            <div className="grid grid-cols-1 gap-2">
                                                {bundledProduct.keyFeatures.slice(0, 4).map((feature, featureIndex) => (
                                                    <div key={featureIndex} className="flex items-center space-x-2">
                                                        <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                                                        <span className="text-sm text-gray-600 dark:text-gray-400">{feature}</span>
                                                    </div>
                                                ))}
                                                {bundledProduct.keyFeatures.length > 4 && (
                                                    <div className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                                                        +{bundledProduct.keyFeatures.length - 4} more features
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Specifications */}
                                        <div className="space-y-2">
                                            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Specifications:</h4>
                                            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                                                {Object.entries(bundledProduct.specifications).slice(0, 3).map(([key, value], specIndex) => (
                                                    <div key={specIndex} className="flex justify-between items-center py-1">
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{key}</span>
                                                        <span className="text-sm text-gray-600 dark:text-gray-400">{value}</span>
                                                    </div>
                                                ))}
                                                {Object.entries(bundledProduct.specifications).length > 3 && (
                                                    <div className="text-sm text-blue-600 dark:text-blue-400 font-medium pt-2">
                                                        View all specifications →
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </Card>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </motion.section>
            )}

            {/* Product Description */}
            <motion.section className="py-20 bg-gray-50 dark:bg-gray-800">
                <div className="container mx-auto px-8 lg:px-16 xl:px-24">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="max-w-4xl mx-auto text-center"
                    >
                        <h2 className={`${poppins.className} text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-6`}>
                            {t('productDetail.about.title', { productName: product.name })}
                        </h2>
                        <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
                            {product.longDescription}
                        </p>
                    </motion.div>
                </div>
            </motion.section>

            {/* Specifications */}
            {!hideSpecs && (
                <motion.section
                    ref={specsRef}
                    className="py-20 bg-white dark:bg-gray-900"
                    initial="hidden"
                    animate={specsInView ? "visible" : "hidden"}
                    variants={containerVariants}
                >
                    <div className="container mx-auto px-8 lg:px-16 xl:px-24">
                        <motion.div className="text-center mb-16" variants={itemVariants}>
                            <motion.h2
                                className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
                                variants={itemVariants}
                            >
                                {t('productDetail.specifications.title')}
                            </motion.h2>
                            <motion.p
                                className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto"
                                variants={itemVariants}
                            >
                                {t('productDetail.specifications.description', { productName: product.name })}
                            </motion.p>
                        </motion.div>

                        <motion.div variants={cardVariants}>
                            <Card className="p-8">
                                <div className="grid md:grid-cols-2 gap-6">
                                    {Object.entries(product.specifications).map(([key, value], index) => (
                                        <motion.div
                                            key={index}
                                            className="flex justify-between items-center py-3 border-b border-gray-200 dark:border-gray-700 last:border-b-0"
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={specsInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                                            transition={{ delay: index * 0.1 }}
                                        >
                                            <span className="font-medium text-gray-900 dark:text-white">{key}</span>
                                            <span className="text-gray-600 dark:text-gray-400">{value}</span>
                                        </motion.div>
                                    ))}
                                </div>
                            </Card>
                        </motion.div>
                    </div>
                </motion.section>
            )}

            {/* Benefits */}
            <motion.section
                ref={benefitsRef}
                className="py-20 bg-gray-50 dark:bg-gray-800"
                initial="hidden"
                animate={benefitsInView ? "visible" : "hidden"}
                variants={containerVariants}
            >
                <div className="container mx-auto px-8 lg:px-16 xl:px-24">
                    <motion.div className="text-center mb-16" variants={itemVariants}>
                        <motion.h2
                            className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}
                            variants={itemVariants}
                        >
                            {t('productDetail.benefits.title')}
                        </motion.h2>
                        <motion.p
                            className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto"
                            variants={itemVariants}
                        >
                            {t('productDetail.benefits.description', { productName: product.name })}
                        </motion.p>
                    </motion.div>

                    <div className="grid lg:grid-cols-2 gap-8">
                        {product.benefits.map((benefit, index) => (
                            <motion.div
                                key={index}
                                variants={cardVariants}
                                whileHover={{ scale: 1.02, x: 10 }}
                                transition={{ duration: 0.3 }}
                            >
                                <Card className="p-6 hover:shadow-lg transition-all duration-300">
                                    <div className="flex items-start space-x-4">
                                        <Shield className="h-6 w-6 text-blue-500 flex-shrink-0 mt-1" />
                                        <span className="text-gray-900 dark:text-white font-medium leading-relaxed">
                                            {benefit}
                                        </span>
                                    </div>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </motion.section>

            {/* CTA Section */}
            <motion.section
                ref={ctaRef}
                className="py-20 bg-gradient-to-br from-blue-500 to-red-600"
                initial="hidden"
                animate={ctaInView ? "visible" : "hidden"}
                variants={containerVariants}
            >
                <div className="container mx-auto px-8 lg:px-16 xl:px-24">
                    <div className="text-center max-w-4xl mx-auto">
                        <motion.h2
                            className={`${poppins.className} text-4xl lg:text-5xl font-bold text-white mb-6`}
                            variants={itemVariants}
                        >
                            {t('productDetail.cta.title')}
                        </motion.h2>

                        <motion.p
                            className="text-xl text-blue-100 mb-8 leading-relaxed"
                            variants={itemVariants}
                        >
                            {t('productDetail.cta.description', { productName: product.name })}
                        </motion.p>

                        <motion.div
                            className="flex flex-col sm:flex-row gap-4 justify-center"
                            variants={itemVariants}
                        >
                            <motion.div
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                {getDefaultCheckoutPlan(product.slug) ? (
                                    <AddToCartButton
                                        slug={product.slug}
                                        planCode={getDefaultCheckoutPlan(product.slug)!.code}
                                        label={t('productDetail.cta.buyNow')}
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
                                            {t('common.contactUs')}
                                            <Zap className="ml-2 h-5 w-5" />
                                        </a>
                                    </Button>
                                )}
                            </motion.div>
                            {/* <motion.div
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <Button
                                    variant="outline"
                                    size="lg"
                                    className="border-white text-white hover:bg-white hover:text-blue-500 px-8 py-6 rounded-full text-lg font-semibold transition-all duration-300"
                                >
                                    {t('productDetail.cta.downloadDatasheet')}
                                    <Download className="ml-2 h-5 w-5" />
                                </Button>
                            </motion.div> */}
                        </motion.div>

                        <motion.div
                            className="mt-12 pt-8 border-t border-blue-400/30"
                            variants={itemVariants}
                        >
                            <p className="text-blue-100 text-sm">
                                {t('productDetail.cta.needHelp')} <span className="text-white font-semibold">{t('productDetail.cta.contactExperts')}</span> {t('productDetail.cta.consultation')}
                            </p>
                        </motion.div>
                    </div>
                </div>
            </motion.section>

            <Footer />
        </div>
    );
}

function LegalDocViewer({ product }: { product: Product }) {
    const t = useTranslations();
    const [viewerUrl, setViewerUrl] = useState<string | null>(null);
    const filePath = product.downloadUrl ?? "/products/Legal-Doc-Verifier Presentation.pdf";
    const isPdf = filePath.toLowerCase().endsWith(".pdf");

    useEffect(() => {
        if (!filePath) {
            setViewerUrl(null);
            return;
        }

        if (isPdf) {
            setViewerUrl(filePath);
            return;
        }

        if (typeof window === "undefined") {
            return;
        }

        const absoluteUrl = new URL(filePath, window.location.origin).toString();
        const officeViewerUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(absoluteUrl)}&wdAr=1&wdDownloadButton=1&wdStartOn=1`;
        setViewerUrl(officeViewerUrl);
    }, [filePath, isPdf]);

    const viewerSource = viewerUrl && isPdf
        ? `${viewerUrl}#toolbar=0&navpanes=0&statusbar=0`
        : viewerUrl;

    return (
        <div className="font-sans">
            <Navbar />

            <section className="pt-32 pb-20 min-h-screen bg-gray-50 dark:bg-gray-900">
                <div className="container mx-auto px-8 lg:px-16 xl:px-24 space-y-8">
                    <nav className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                        <Link href="/" className="flex items-center hover:text-blue-500 transition-colors">
                            <Home className="h-4 w-4 mr-1" />
                            {t('productDetail.breadcrumb.home')}
                        </Link>
                        <ChevronRight className="h-4 w-4 text-gray-400" />
                        <Link href="/products" className="hover:text-blue-500 transition-colors">
                            {t('productDetail.breadcrumb.products')}
                        </Link>
                        <ChevronRight className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-900 dark:text-white font-medium">{product.name}</span>
                    </nav>

                    <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <p className="text-sm uppercase tracking-widest text-blue-500 font-semibold">{product.category}</p>
                            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mt-2">
                                {product.name}
                            </h1>
                            <p className="text-lg text-gray-600 dark:text-gray-300 mt-4 max-w-3xl">
                                {product.description}
                            </p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
                            <Button asChild variant="outline" className="rounded-full px-6 py-3">
                                <Link href="/products">{t('productDetail.breadcrumb.products')}</Link>
                            </Button>
                        </div>
                    </div>

                    <div className="rounded-3xl border border-gray-100 dark:border-gray-800 shadow-2xl overflow-hidden bg-white dark:bg-gray-800 aspect-[4/3]">
                        {viewerSource ? (
                            <iframe
                                src={viewerSource}
                                className="w-full h-full"
                                title={`${product.name} viewer`}
                                allowFullScreen={!isPdf}
                                loading="lazy"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-500 dark:text-gray-300 text-sm">
                                {t('common.loading')}
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-gray-600 dark:text-gray-300 text-sm">
                            {product.longDescription}
                        </p>
                        <div className="flex flex-wrap gap-3">
                            <Button asChild className="rounded-full px-6 py-3">
                                <a href="https://sydeco.taplink.id/" target="_blank" rel="noopener noreferrer">
                                    {t('common.contactUs')}
                                </a>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
}
