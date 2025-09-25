import { Shield, Lock, Eye, LucideIcon, Package } from "lucide-react";

export interface BundledProduct {
  name: string;
  description: string;
  keyFeatures: string[];
  specifications: { [key: string]: string };
  individualPrice: string;
}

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
  bundledProducts?: BundledProduct[];
  useIconInsteadOfImage?: boolean;
}

export const featuredProducts: Product[] = [
  {
    id: 1,
    slug: "archangel",
    name: "Archangel",
    category: "Firewall",
    description: "The intelligent firewall solution with AI-driven threat detection and real-time monitoring.",
    longDescription: "ARCHANGEL© 2.0 Next Generation Firewall is a very sophisticated protection system, much more than simple peripheral protection: It protects in depth against any attack coming from the outside as well as against those coming from within the private network.",
    price: "$299/month",
    rating: 4.9,
    reviews: 1250,
    features: [
      "AI-Powered Threat Detection & Protection",
      "Real-time Network Monitoring & Protection", 
      "Advanced Firewall Protection",
      "Intrusion Prevention System",
      "24/7 Security Operations Center",
      "Traffic Scanning",
      "Deep Packet Inspection",
      "Geolocation Blocking",
      "Application Control",
      "VPN Support",
      "NIDS / HIDS / IPS / DPI"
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
    image: "/products/Archangel.png",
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
    image: "/products/SydeCloud.png",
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
    image: "/products/RitAPI.png",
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
    id: 4,
    slug: "all-in-one",
    name: "All In One",
    category: "Security Suite Bundle",
    description: "Complete cybersecurity solution bundle including Archangel 2.0 MiniFW-AI_Sectors, Sydecloud, SP One, and SST for comprehensive enterprise protection.",
    longDescription: "The All In One bundle provides the ultimate cybersecurity solution by combining our most powerful products: Archangel firewall protection, Sydecloud secure storage, SP One system protection, and SST (Secure System of Transmission) for complete data transmission security. This comprehensive suite offers enterprise-grade protection across all critical security domains, ensuring your organization has layered defense against modern cyber threats.",
    price: "$799/month",
    rating: 5.0,
    reviews: 450,
    features: [
      "Complete Firewall Protection (Archangel 2.0 MiniFW-AI_Sectors)",
      "Secure Cloud Storage (Sydecloud)",
      "System Protection (SP One)",
      "Secure Transmission (SST)",
      "AI-Powered Threat Detection",
      "End-to-End Encryption",
      "Real-time Monitoring",
      "24/7 Security Operations Center",
      "Automated Backup Systems",
      "Compliance Management",
      "Intrusion Prevention System",
      "Data Loss Prevention",
      "Multi-Layer Security Architecture",
      "Centralized Management Dashboard",
      "Priority Support & Training"
    ],
    specifications: {
      "Bundle Components": "4 Products",
      "Total Throughput": "10+ Gbps",
      "Storage Capacity": "Unlimited",
      "Encryption": "Military-grade AES-256",
      "Uptime": "99.99%",
      "Concurrent Sessions": "1,000,000+",
      "Geographic Coverage": "Global",
      "Support Level": "Premium 24/7",
      "Implementation": "Guided Setup"
    },
    benefits: [
      "Save 30% compared to individual product purchases",
      "Unified security management across all domains",
      "Comprehensive protection against all threat vectors",
      "Simplified deployment and maintenance",
      "Single point of contact for support",
      "Enhanced integration between security components",
      "Priority access to new features and updates"
    ],
    icon: Package,
    badge: "Best Value",
    image: "/products/AllInOne.png",
    useIconInsteadOfImage: true,
    gallery: [
      "/api/placeholder/800/400",
      "/api/placeholder/600/400",
      "/api/placeholder/600/400",
      "/api/placeholder/600/400"
    ],
    downloadUrl: "#",
    demoUrl: "#",
    bundledProducts: [
      {
        name: "Archangel 2.0 MiniFW-AI_Sectors",
        description: "Next Generation Firewall with AI-driven threat detection and real-time network monitoring for comprehensive perimeter protection.",
        keyFeatures: [
          "AI-Powered Threat Detection & Protection",
          "Real-time Network Monitoring & Protection",
          "Advanced Firewall Protection",
          "Intrusion Prevention System (IPS)",
          "Deep Packet Inspection (DPI)",
          "Geolocation Blocking",
          "VPN Support",
          "NIDS / HIDS / IPS / DPI"
        ],
        specifications: {
          "Throughput": "10 Gbps",
          "Concurrent Sessions": "1,000,000",
          "VPN Tunnels": "5,000",
          "Users": "Unlimited",
          "High Availability": "Active/Passive & Active/Active"
        },
        individualPrice: "$299/month"
      },
      {
        name: "Sydecloud",
        description: "Enterprise-grade private cloud storage with military-level encryption and complete data sovereignty for secure data management.",
        keyFeatures: [
          "End-to-End Encryption (AES-256)",
          "Automated Backup Systems",
          "Compliance Management",
          "Data Loss Prevention",
          "Multi-Region Replication",
          "Advanced Access Controls",
          "Audit Trail & Reporting",
          "API Integration"
        ],
        specifications: {
          "Storage Capacity": "Unlimited",
          "Encryption": "AES-256",
          "Uptime": "99.99%",
          "Backup Frequency": "Real-time",
          "Retention Period": "Configurable",
          "Geographic Regions": "Multiple"
        },
        individualPrice: "$199/month"
      },
      {
        name: "SP One",
        description: "Advanced system protection solution providing comprehensive endpoint security and system monitoring for enterprise environments.",
        keyFeatures: [
          "Endpoint Detection & Response (EDR)",
          "Real-time System Monitoring",
          "Malware Protection",
          "Behavioral Analysis",
          "System Vulnerability Assessment",
          "Automated Threat Response",
          "Configuration Management",
          "Patch Management"
        ],
        specifications: {
          "Supported OS": "Windows, Linux, macOS",
          "Endpoints": "Unlimited",
          "Response Time": "< 5 seconds",
          "Detection Accuracy": "99.8%",
          "Update Frequency": "Real-time",
          "Integration": "SIEM/SOAR Compatible"
        },
        individualPrice: "$149/month"
      },
      {
        name: "SST (Secure System of Transmission)",
        description: "Military-grade secure transmission system ensuring end-to-end encrypted communication and data transfer across all networks.",
        keyFeatures: [
          "End-to-End Encrypted Communication",
          "Secure File Transfer Protocol",
          "Multi-Channel Encryption",
          "Certificate Management",
          "Secure VoIP Communication",
          "Data Integrity Verification",
          "Network Traffic Encryption",
          "Zero-Trust Network Access"
        ],
        specifications: {
          "Encryption Standard": "Military-grade AES-256",
          "Protocols": "TLS 1.3, IPSec, SRTP",
          "Bandwidth": "Unlimited",
          "Concurrent Connections": "10,000+",
          "Latency": "< 2ms overhead",
          "Compliance": "FIPS 140-2 Level 3"
        },
        individualPrice: "$199/month"
      }
    ]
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
