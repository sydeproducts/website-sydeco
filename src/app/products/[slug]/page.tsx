"use client"

import { notFound } from "next/navigation";
import { Poppins } from "next/font/google";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getProductBySlug } from "@/data/products";
import {
    Star,
    CheckCircle,
    Download,
    Play,
    Users,
    Award,
    Shield,
    Zap,
    ChevronRight,
    Home
} from "lucide-react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

const poppins = Poppins({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
});

export default function ProductDetailPage() {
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

    return (
        <div className="font-sans">
            <Navbar />

            {/* Breadcrumb */}
            <div className="pt-32 pb-4 bg-gray-50 dark:bg-gray-900">
                <div className="container mx-auto px-8 lg:px-16 xl:px-24">
                    <nav className="flex items-center space-x-2 text-sm">
                        <Link href="/" className="flex items-center text-gray-500 hover:text-orange-500 transition-colors">
                            <Home className="h-4 w-4 mr-1" />
                            Home
                        </Link>
                        <ChevronRight className="h-4 w-4 text-gray-400" />
                        <Link href="/products" className="text-gray-500 hover:text-orange-500 transition-colors">
                            Products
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
                            <div className="flex items-center space-x-4 mb-6">
                                <Badge variant="secondary" className="bg-orange-500 text-white">
                                    {product.badge}
                                </Badge>
                                <Badge variant="outline">
                                    {product.category}
                                </Badge>
                            </div>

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

                            {/* Rating and Reviews */}
                            <motion.div
                                className="flex items-center space-x-6 mb-8"
                                variants={itemVariants}
                            >
                                <div className="flex items-center space-x-2">
                                    <div className="flex items-center">
                                        {[...Array(5)].map((_, i) => (
                                            <Star
                                                key={i}
                                                className={`h-5 w-5 ${i < Math.floor(product.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                                            />
                                        ))}
                                    </div>
                                    <span className="text-gray-900 dark:text-white font-semibold">{product.rating}</span>
                                </div>
                                <div className="flex items-center space-x-2 text-gray-500">
                                    <Users className="h-4 w-4" />
                                    <span>{product.reviews.toLocaleString()} reviews</span>
                                </div>
                            </motion.div>

                            {/* Price and Actions */}
                            <motion.div
                                className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6"
                                variants={itemVariants}
                            >
                                <div className="text-3xl font-bold text-gray-900 dark:text-white">
                                    {product.price}
                                </div>
                                <div className="flex space-x-4">
                                    <motion.div
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                    >
                                        <Button size="lg" className="bg-orange-500 hover:bg-orange-600 text-white">
                                            Get Started
                                            <Zap className="ml-2 h-5 w-5" />
                                        </Button>
                                    </motion.div>
                                    <motion.div
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                    >
                                        <Button variant="outline" size="lg">
                                            <Play className="mr-2 h-4 w-4" />
                                            View Demo
                                        </Button>
                                    </motion.div>
                                </div>
                            </motion.div>
                        </motion.div>

                        {/* Product Image */}
                        <motion.div
                            className="relative"
                            variants={itemVariants}
                        >
                            <div className="relative bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 rounded-2xl p-12 shadow-2xl">
                                <motion.div
                                    className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-blue-500/10 rounded-2xl"
                                    animate={{
                                        background: [
                                            "linear-gradient(to bottom right, rgba(249, 115, 22, 0.1), rgba(59, 130, 246, 0.1))",
                                            "linear-gradient(to bottom right, rgba(59, 130, 246, 0.1), rgba(249, 115, 22, 0.1))",
                                            "linear-gradient(to bottom right, rgba(249, 115, 22, 0.1), rgba(59, 130, 246, 0.1))"
                                        ]
                                    }}
                                    transition={{ duration: 4, repeat: Infinity }}
                                />
                                <motion.div
                                    className="flex items-center justify-center relative z-10"
                                    whileHover={{ scale: 1.05, rotate: 5 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <IconComponent className="h-32 w-32 text-orange-500" />
                                </motion.div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </motion.section>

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
                            Key Features
                        </motion.h2>
                        <motion.p
                            className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto"
                            variants={itemVariants}
                        >
                            Discover what makes {product.name} the perfect solution for your cybersecurity needs.
                        </motion.p>
                    </motion.div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {product.features.map((feature, index) => (
                            <motion.div
                                key={index}
                                variants={cardVariants}
                                whileHover={{ scale: 1.02, y: -5 }}
                                transition={{ duration: 0.3 }}
                            >
                                <Card className="p-6 hover:shadow-lg transition-all duration-300">
                                    <div className="flex items-center space-x-3">
                                        <CheckCircle className="h-6 w-6 text-green-500 flex-shrink-0" />
                                        <span className="font-medium text-gray-900 dark:text-white">{feature}</span>
                                    </div>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </motion.section>

            {/* Product Description */}
            <motion.section className="py-20 bg-gray-50 dark:bg-gray-800">
                <div className="container mx-auto px-8 lg:px-16 xl:px-24">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            <h2 className={`${poppins.className} text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-6`}>
                                About {product.name}
                            </h2>
                            <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
                                {product.longDescription}
                            </p>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                        >
                            <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-xl">
                                <div className="flex items-center space-x-4 mb-6">
                                    <Award className="h-8 w-8 text-orange-500" />
                                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                                        Industry Leading
                                    </h3>
                                </div>
                                <p className="text-gray-600 dark:text-gray-300">
                                    Trusted by over 10,000+ organizations worldwide for mission-critical security operations.
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </motion.section>

            {/* Specifications */}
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
                            Technical Specifications
                        </motion.h2>
                        <motion.p
                            className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto"
                            variants={itemVariants}
                        >
                            Detailed technical information about {product.name} capabilities and requirements.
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
                            Business Benefits
                        </motion.h2>
                        <motion.p
                            className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto"
                            variants={itemVariants}
                        >
                            See how {product.name} can transform your business operations and security posture.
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
                                        <Shield className="h-6 w-6 text-orange-500 flex-shrink-0 mt-1" />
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
                className="py-20 bg-gradient-to-br from-orange-500 to-red-600"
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
                            Ready to Get Started?
                        </motion.h2>

                        <motion.p
                            className="text-xl text-orange-100 mb-8 leading-relaxed"
                            variants={itemVariants}
                        >
                            Join thousands of organizations who trust {product.name} to protect their critical assets.
                        </motion.p>

                        <motion.div
                            className="flex flex-col sm:flex-row gap-4 justify-center"
                            variants={itemVariants}
                        >
                            <motion.div
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <Button size="lg" className="bg-white text-orange-500 hover:bg-gray-50 px-8 py-6 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300">
                                    Start Free Trial
                                    <Zap className="ml-2 h-5 w-5" />
                                </Button>
                            </motion.div>
                            <motion.div
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <Button
                                    variant="outline"
                                    size="lg"
                                    className="border-white text-white hover:bg-white hover:text-orange-500 px-8 py-6 rounded-full text-lg font-semibold transition-all duration-300"
                                >
                                    Download Datasheet
                                    <Download className="ml-2 h-5 w-5" />
                                </Button>
                            </motion.div>
                        </motion.div>

                        <motion.div
                            className="mt-12 pt-8 border-t border-orange-400/30"
                            variants={itemVariants}
                        >
                            <p className="text-orange-100 text-sm">
                                Need help choosing the right plan? <span className="text-white font-semibold">Contact our experts</span> for a personalized consultation.
                            </p>
                        </motion.div>
                    </div>
                </div>
            </motion.section>

            <Footer />
        </div>
    );
}
