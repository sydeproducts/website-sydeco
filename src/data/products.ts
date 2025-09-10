import { Shield, Lock, Eye, LucideIcon } from "lucide-react";

export interface Product {
  id: number;
  slug: string;
  name: string;
  category: string;
  description: string;
  longDescription: string;
  price: string;
  rating: number;
  reviews: number;
  features: string[];
  specifications: { [key: string]: string };
  benefits: string[];
  icon: LucideIcon;
  badge: string;
  image: string;
  gallery: string[];
  downloadUrl?: string;
  demoUrl?: string;
}

export const featuredProducts: Product[] = [
  {
    id: 1,
    slug: "archangel",
    name: "Archangel",
    category: "Firewall",
    description: "The intelligent firewall solution with AI-driven threat detection and real-time monitoring.",
    longDescription: "Archangel represents the next generation of firewall technology, combining advanced artificial intelligence with traditional security measures to provide unparalleled protection for your network infrastructure. Our cutting-edge solution uses machine learning algorithms to adapt to new threats in real-time, ensuring your business stays protected against both known and emerging cyber threats.",
    price: "$299/month",
    rating: 4.9,
    reviews: 1250,
    features: [
      "AI-Powered Threat Detection",
      "Real-time Network Monitoring", 
      "Advanced Firewall Protection",
      "Intrusion Prevention System",
      "24/7 Security Operations Center",
      "Automated Response System",
      "Deep Packet Inspection",
      "Geolocation Blocking",
      "Application Control",
      "VPN Support"
    ],
    specifications: {
      "Throughput": "10 Gbps",
      "Concurrent Sessions": "1,000,000",
      "VPN Tunnels": "5,000",
      "Users": "Unlimited",
      "High Availability": "Active/Passive & Active/Active",
      "Form Factor": "1U Rackmount",
      "Power Consumption": "150W",
      "Operating Temperature": "0°C to 40°C"
    },
    benefits: [
      "Reduce security incidents by up to 95%",
      "Improve network performance with intelligent traffic management",
      "Lower operational costs with automated threat response",
      "Ensure compliance with industry regulations",
      "Scale seamlessly as your business grows"
    ],
    icon: Shield,
    badge: "Most Popular",
    image: "/api/placeholder/800/400",
    gallery: [
      "/api/placeholder/800/400",
      "/api/placeholder/600/400", 
      "/api/placeholder/600/400",
      "/api/placeholder/600/400"
    ],
    downloadUrl: "#",
    demoUrl: "#"
  },
  {
    id: 2,
    slug: "sydecloud",
    name: "Sydecloud",
    category: "Private Cloud Storage",
    description: "The secure and scalable cloud storage solution with end-to-end encryption and real-time monitoring.",
    longDescription: "Sydecloud delivers enterprise-grade cloud storage with military-level encryption and complete data sovereignty. Built for organizations that cannot compromise on security, our private cloud solution ensures your sensitive data remains under your complete control while providing the flexibility and scalability of cloud computing.",
    price: "$199/month",
    rating: 4.8,
    reviews: 890,
    features: [
      "End-to-End Encryption",
      "Automated Backup Systems",
      "Compliance Management", 
      "Data Loss Prevention",
      "Secure Cloud Storage",
      "Multi-Region Replication",
      "Advanced Access Controls",
      "Audit Trail & Reporting",
      "API Integration",
      "Mobile Access"
    ],
    specifications: {
      "Storage Capacity": "Unlimited",
      "Encryption": "AES-256",
      "Uptime": "99.99%",
      "Backup Frequency": "Real-time",
      "Retention Period": "Configurable",
      "API Calls": "Unlimited",
      "Bandwidth": "Unlimited",
      "Geographic Regions": "Multiple"
    },
    benefits: [
      "Maintain complete data sovereignty and control",
      "Reduce storage costs by up to 60%",
      "Ensure business continuity with automated backups",
      "Meet compliance requirements effortlessly",
      "Access your data from anywhere, securely"
    ],
    icon: Lock,
    badge: "Enterprise Choice",
    image: "/api/placeholder/800/400",
    gallery: [
      "/api/placeholder/800/400",
      "/api/placeholder/600/400",
      "/api/placeholder/600/400", 
      "/api/placeholder/600/400"
    ],
    downloadUrl: "#",
    demoUrl: "#"
  },
  {
    id: 3,
    slug: "ritapi",
    name: "RitAPI",
    category: "Web Application Firewall",
    description: "The comprehensive web application firewall with advanced threat intelligence and real-time monitoring.",
    longDescription: "RitAPI provides comprehensive protection for your web applications with advanced threat intelligence and machine learning capabilities. Our Web Application Firewall goes beyond traditional signature-based detection to provide behavioral analysis and zero-day protection, ensuring your web applications remain secure against sophisticated attacks.",
    price: "$399/month",
    rating: 4.9,
    reviews: 675,
    features: [
      "360° Threat Visibility",
      "Proactive Threat Hunting",
      "Behavioral Analytics",
      "Incident Response Automation",
      "Threat Intelligence Feeds",
      "SSL/TLS Inspection",
      "Bot Protection",
      "DDoS Mitigation",
      "OWASP Top 10 Protection",
      "Custom Rule Engine"
    ],
    specifications: {
      "Request Processing": "1M requests/second",
      "SSL Throughput": "5 Gbps",
      "Geographic Coverage": "Global",
      "Detection Accuracy": "99.9%",
      "Response Time": "<1ms",
      "Rule Updates": "Real-time",
      "Supported Protocols": "HTTP/HTTPS/WebSocket",
      "Integration": "REST API"
    },
    benefits: [
      "Block 99.9% of web application attacks",
      "Improve application performance with caching",
      "Reduce false positives with AI-driven analysis",
      "Ensure PCI DSS and GDPR compliance",
      "Gain deep insights into application traffic"
    ],
    icon: Eye,
    badge: "Premium",
    image: "/api/placeholder/800/400",
    gallery: [
      "/api/placeholder/800/400",
      "/api/placeholder/600/400",
      "/api/placeholder/600/400",
      "/api/placeholder/600/400"
    ],
    downloadUrl: "#",
    demoUrl: "#"
  }
];

export function getProductById(id: number): Product | undefined {
  return featuredProducts.find(product => product.id === id);
}

export function getProductBySlug(slug: string): Product | undefined {
  return featuredProducts.find(product => product.slug === slug);
}

export function getAllProducts(): Product[] {
  return featuredProducts;
}
