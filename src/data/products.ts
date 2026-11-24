import { Shield, Lock, Eye, LucideIcon, Package, ShieldCheck } from "lucide-react";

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
  /**
   * Harga numerik dalam Rupiah penuh (tanpa desimal).
   * Ini adalah SATU-SATUNYA sumber harga yang dipakai backend checkout.
   * Kosongkan untuk produk yang tidak dijual langsung (Contact Sales).
   */
  priceIdr?: number;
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
    priceIdr: 4700000,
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
    priceIdr: 3100000,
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
    priceIdr: 6200000,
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
    priceIdr: 12500000,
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
  ,
  {
    id: 5,
    slug: "sydeco-deep-learning-machine",
    name: "Sydeco Deep Learning Machine",
    category: "Artificial Intelligence",
    description: "SYDECO Deep Learning Machine — the intelligent engine behind AI innovation for document analysis, cybersecurity, education, and decision support.",
    longDescription: "The SYDECO Deep Learning Machine is a modular AI system built to reliably and securely handle complex tasks. Combining high performance with a modular architecture, it enables legal document analysis, cybersecurity event correlation, teaching and learning support, and decision-making across sectors. Proudly built in Indonesia, it can operate fully offline or integrate with existing systems, and is easy to deploy in on‑premises or private cloud environments.",
    price: "Contact Sales",
    rating: 4.9,
    reviews: 320,
    features: [
      // Core Capabilities
      "Legal Document Analysis",
      "Cybersecurity Event Correlation",
      "Learning and Education Tools",
      "Decision Support",
      // Technical Capabilities
      "Optimized Training & Inference Pipelines",
      "Model Serving with Autoscaling",
      "Support for CNN/RNN/Transformers",
      "Integrated Data Pipeline & Feature Store",
      "GPU/CPU Hybrid Execution",
      "MLOps Integration (Model CI/CD)"
    ],
    specifications: {
      "Supported Frameworks": "TensorFlow, PyTorch, ONNX",
      "Acceleration": "GPU/CPU Hybrid",
      "Deployment": "On-Prem / Private Cloud",
      "Autoscaling": "Horizontal & Vertical",
      "Monitoring": "Latency, Throughput, Drift"
    },
    benefits: [
      // Use Cases
      "LegalTech Platform",
      "Cyber Defense Systems",
      "Smart Cities & Public Policy",
      "Schools and EdTech Solutions",
      // Why Choose
      "Multilingual Support",
      "Works Offline or Integrated",
      "Modular and Secure",
      "Easy Integration",
      "Proudly Built in Indonesia"
    ],
    icon: Eye,
    badge: "AI Platform",
    image: "/products/ArtificialIntelligence.png",
    useIconInsteadOfImage: true,
    gallery: [
      "/api/placeholder/800/400",
      "/api/placeholder/600/400",
      "/api/placeholder/600/400"
    ],
    downloadUrl: "#",
    demoUrl: "#"
  }
  ,
  {
    id: 6,
    slug: "sydeco-light-machine-learning-engine",
    name: "Sydeco Light Machine Learning Engine",
    category: "Artificial Intelligence",
    description: "Modular, efficient, and multi-purpose ML engine designed for local CPU execution on modest hardware—fast, cloud-independent, and easy to integrate.",
    longDescription: "Sydeco LightML Engine is a modular machine learning platform engineered for local execution without cloud dependency. Optimized for low-resource environments, it supports multiple input types and produces interpretable outputs. The engine powers real-time use cases across cybersecurity, legal tech, document verification, and education, and can be embedded on desktops or scaled to servers as needs evolve.",
    price: "Contact Sales",
    rating: 4.8,
    reviews: 210,
    features: [
      "Modular architecture with pluggable models per task",
      "Supports text, image, and structured data inputs",
      "Outputs labels, scores, and explanations (where applicable)",
      "CPU-only runtime optimized for low-resource environments",
      "Real-time on-device inference with low power consumption",
      "Offline operation with optional intermittent connectivity",
      "Model quantization and pruning for efficiency",
      "Secure, signed update mechanism",
      "Traffic Behavior Classifier (e.g., MiniFW-AI) — real-time on school firewalls",
      "YouTube Shorts vs Long Classifier — metadata-based, production-proven",
      "Legal Document Verifier — clauses, jurisdiction, risk checks (CPU-compatible)",
      "AI Text / Plagiarism Detection — DistilBERT/TF-IDF class of models",
      "Document Sorter for Schools — topic grouping & plagiarism checks",
      "Offensive Content Detector — fast keyword/ML-based filtering"
    ],
    specifications: {
      "Runtime": "CPU-only (optimized for desktops and industrial PCs)",
      "Architecture": "Modular, pluggable model pipeline",
      "Inputs": "Text, Images, Structured Data",
      "Outputs": "Labels, Scores, Explanations",
      "Memory Footprint": "< 50 MB typical (model-dependent)",
      "Connectivity": "Offline-first; optional MQTT/HTTP integration",
      "Deployment": "Local desktop, on-prem server; no cloud required",
      "Security": "Signed model and configuration updates"
    },
    benefits: [
      // Functions fully supported on current PC (CPU)
      "Real-time Traffic Behavior Classifier (MiniFW-AI)",
      "YouTube Shorts vs Long Classifier (flow metadata)",
      "Legal Document Verifier (clauses, jurisdiction, risk)",
      "AI Text / Plagiarism Detection (DistilBERT/TF-IDF class)",
      "Document Sorter for Schools (topic & plagiarism checks)",
      "Offensive Content Detector (keyword/ML filtering)",
      // Functions supported with optimization
      "Virus File Scanner (binary-to-image, light CNN)",
      "Custom File Policy Engine (NLP + rules)",
      // Functions needing GPU/upgrade
      "Hoax/Fake News Detector (claim validation, embeddings)",
      "Online Certificate Validator (layout/stamp detection)",
      // Strategic recommendations
      "Optimize for CPU; avoid heavy LLMs unless offloaded",
      "Use batch/queues for large workloads",
      "Separate lightweight desktop vs advanced server modules",
      "Offer add-ons/upgrades for full hoax/certificate validation"
    ],
    icon: Eye,
    badge: "Edge AI",
    image: "/artificial-intelligence.jpeg",
    useIconInsteadOfImage: false,
    gallery: [
      "/api/placeholder/800/400",
      "/api/placeholder/600/400",
      "/api/placeholder/600/400"
    ],
    downloadUrl: "#",
    demoUrl: "#"
  }
  ,
  {
    id: 7,
    slug: "legal-doc-verifier",
    name: "Legal Doc Verifier",
    category: "Document Intelligence",
    description: "AI-assisted verification workbench that validates legal documents, clauses, and compliance requirements in minutes.",
    longDescription: "Legal Doc Verifier combines Sydeco's NLP pipelines and expert-created rule sets to inspect agreements, procurement packages, and government forms in a single view. It highlights risky clauses, missing attachments, or jurisdiction mismatches, and produces an audit-friendly summary that can be exported or shared instantly.",
    price: "Contact Sales",
    rating: 4.7,
    reviews: 145,
    features: [
      "Clause pattern recognition with multilingual support",
      "Automatic risk scoring & compliance heatmaps",
      "Offline-ready verification pipeline",
      "Jurisdiction & regulation cross-check",
      "Digital signature & stamp validation helper",
      "PDF & Office document ingestion",
      "Bulk review queue with annotations",
      "Exportable verification report"
    ],
    specifications: {
      "Input Formats": "PDF, DOCX, PPTX, Scanned Images (OCR optional)",
      "Processing Modes": "Online & Offline",
      "Workflow": "Single or Batch Review",
      "Report Output": "PDF, DOCX, JSON",
      "Security": "Air-gapped capable, encrypted storage",
      "Deployment": "On-Prem / Private Cloud"
    },
    benefits: [
      "Reduce manual review time by up to 80%",
      "Surface risky clauses before signing",
      "Maintain consistent compliance across teams",
      "Enable digital evidence trails for audits",
      "Operate securely inside regulated environments"
    ],
    icon: Package,
    badge: "Document AI",
    image: "/products/Archangel.png",
    useIconInsteadOfImage: true,
    gallery: [
      "/api/placeholder/800/400",
      "/api/placeholder/600/400",
      "/api/placeholder/600/400"
    ],
    downloadUrl: "/products/Legal-Doc-Verifier Presentation.pdf",
    demoUrl: "/products/legal-doc-verifier"
  }
  ,
  {
    id: 8,
    slug: "mini-fw-ai-establishments",
    name: "MiniFW-AI Establishments",
    category: "MiniFW-AI",
    description: "Sector-tuned MiniFW-AI edition for stores, hotels, and campuses with prebuilt policies and AI threat detection.",
    longDescription: "MiniFW-AI Establishments ships with presets for retail, hospitality, and campus environments, combining Archangel-grade firewalling with AI-driven traffic behavior analysis to keep guests and staff safe without complex setup.",
    price: "Contact Sales",
    rating: 4.8,
    reviews: 280,
    features: [
      "AI-powered threat detection and policy enforcement",
      "Real-time network monitoring with alerting",
      "Deep Packet Inspection with sector presets",
      "VPN and remote access security",
      "24/7 Security Operations Center ready",
      "Easy deployment with guided setup"
    ],
    specifications: {
      "Throughput": "5 Gbps",
      "Concurrent Sessions": "250,000",
      "VPN Tunnels": "1,000",
      "Form Factor": "Desktop / 1U",
      "High Availability": "Active/Passive"
    },
    benefits: [
      "Sector-tuned firewall policies out of the box",
      "Reduces breach risk with AI behavioral analysis",
      "Fast deployment without specialist teams"
    ],
    icon: Shield,
    badge: "Sector Edition",
    image: "/products/Archangel.png",
    gallery: [
      "/api/placeholder/800/400",
      "/api/placeholder/600/400",
      "/api/placeholder/600/400"
    ],
    downloadUrl: "/products/MiniFW-AI_Establishments.pdf",
    demoUrl: "#"
  }
  ,
  {
    id: 9,
    slug: "mini-fw-ai-financial",
    name: "MiniFW-AI Financial",
    category: "MiniFW-AI",
    description: "Financial-sector MiniFW-AI with compliance-focused policies and AI anomaly detection for transactions and branches.",
    longDescription: "MiniFW-AI Financial delivers banking-grade protection with templates for branch networks, ATMs, and back-office systems, pairing strict compliance controls with AI-based anomaly detection for faster incident response.",
    price: "Contact Sales",
    rating: 4.9,
    reviews: 310,
    features: [
      "AI-powered threat detection and policy enforcement",
      "Real-time network monitoring with alerting",
      "Deep Packet Inspection with sector presets",
      "VPN and remote access security",
      "24/7 Security Operations Center ready",
      "Easy deployment with guided setup"
    ],
    specifications: {
      "Throughput": "5 Gbps",
      "Concurrent Sessions": "250,000",
      "VPN Tunnels": "1,000",
      "Form Factor": "Desktop / 1U",
      "High Availability": "Active/Passive"
    },
    benefits: [
      "Sector-tuned firewall policies out of the box",
      "Reduces breach risk with AI behavioral analysis",
      "Fast deployment without specialist teams"
    ],
    icon: Shield,
    badge: "Sector Edition",
    image: "/products/Archangel.png",
    gallery: [
      "/api/placeholder/800/400",
      "/api/placeholder/600/400",
      "/api/placeholder/600/400"
    ],
    downloadUrl: "/products/MiniFW-AI_Financial.pdf",
    demoUrl: "#"
  }
  ,
  {
    id: 10,
    slug: "mini-fw-ai-government",
    name: "MiniFW-AI Government",
    category: "MiniFW-AI",
    description: "Government-focused MiniFW-AI with zero-trust policies, segmentation, and AI-driven threat visibility.",
    longDescription: "MiniFW-AI Government provides secure segmentation for government offices and services, enforcing strict access controls while AI monitors traffic patterns to detect insider and external threats in real time.",
    price: "Contact Sales",
    rating: 4.9,
    reviews: 295,
    features: [
      "AI-powered threat detection and policy enforcement",
      "Real-time network monitoring with alerting",
      "Deep Packet Inspection with sector presets",
      "VPN and remote access security",
      "24/7 Security Operations Center ready",
      "Easy deployment with guided setup"
    ],
    specifications: {
      "Throughput": "5 Gbps",
      "Concurrent Sessions": "250,000",
      "VPN Tunnels": "1,000",
      "Form Factor": "Desktop / 1U",
      "High Availability": "Active/Passive"
    },
    benefits: [
      "Sector-tuned firewall policies out of the box",
      "Reduces breach risk with AI behavioral analysis",
      "Fast deployment without specialist teams"
    ],
    icon: Shield,
    badge: "Sector Edition",
    image: "/products/Archangel.png",
    gallery: [
      "/api/placeholder/800/400",
      "/api/placeholder/600/400",
      "/api/placeholder/600/400"
    ],
    downloadUrl: "/products/MiniFW-AI_Government.pdf",
    demoUrl: "#"
  }
  ,
  {
    id: 11,
    slug: "mini-fw-ai-hospital",
    name: "MiniFW-AI Hospital",
    category: "MiniFW-AI",
    description: "Healthcare-grade MiniFW-AI to secure patient data, medical devices, and hospital operations with AI oversight.",
    longDescription: "MiniFW-AI Hospital protects clinical networks and connected devices, combining HIPAA-ready controls with AI-driven anomaly detection to keep patient data and hospital workflows safe.",
    price: "Contact Sales",
    rating: 4.8,
    reviews: 260,
    features: [
      "AI-powered threat detection and policy enforcement",
      "Real-time network monitoring with alerting",
      "Deep Packet Inspection with sector presets",
      "VPN and remote access security",
      "24/7 Security Operations Center ready",
      "Easy deployment with guided setup"
    ],
    specifications: {
      "Throughput": "5 Gbps",
      "Concurrent Sessions": "250,000",
      "VPN Tunnels": "1,000",
      "Form Factor": "Desktop / 1U",
      "High Availability": "Active/Passive"
    },
    benefits: [
      "Sector-tuned firewall policies out of the box",
      "Reduces breach risk with AI behavioral analysis",
      "Fast deployment without specialist teams"
    ],
    icon: Shield,
    badge: "Sector Edition",
    image: "/products/Archangel.png",
    gallery: [
      "/api/placeholder/800/400",
      "/api/placeholder/600/400",
      "/api/placeholder/600/400"
    ],
    downloadUrl: "/products/MiniFW-AI_Hospital.pdf",
    demoUrl: "#"
  }
  ,
  {
    id: 12,
    slug: "mini-fw-ai-legal",
    name: "MiniFW-AI Legal",
    category: "MiniFW-AI",
    description: "MiniFW-AI for legal teams and firms with document-centric protections and AI monitoring for compliance.",
    longDescription: "MiniFW-AI Legal helps firms protect confidential matters and e-discovery workflows with policy templates for legal operations and AI that spots suspicious data movements early.",
    price: "Contact Sales",
    rating: 4.7,
    reviews: 240,
    features: [
      "AI-powered threat detection and policy enforcement",
      "Real-time network monitoring with alerting",
      "Deep Packet Inspection with sector presets",
      "VPN and remote access security",
      "24/7 Security Operations Center ready",
      "Easy deployment with guided setup"
    ],
    specifications: {
      "Throughput": "5 Gbps",
      "Concurrent Sessions": "250,000",
      "VPN Tunnels": "1,000",
      "Form Factor": "Desktop / 1U",
      "High Availability": "Active/Passive"
    },
    benefits: [
      "Sector-tuned firewall policies out of the box",
      "Reduces breach risk with AI behavioral analysis",
      "Fast deployment without specialist teams"
    ],
    icon: Shield,
    badge: "Sector Edition",
    image: "/products/Archangel.png",
    gallery: [
      "/api/placeholder/800/400",
      "/api/placeholder/600/400",
      "/api/placeholder/600/400"
    ],
    downloadUrl: "/products/MiniFW-AI_Legal.pdf",
    demoUrl: "#"
  }
  ,
  {
    id: 13,
    slug: "mini-fw-ai-school",
    name: "MiniFW-AI School",
    category: "MiniFW-AI",
    description: "Education-ready MiniFW-AI for schools and universities with classroom-safe policies and AI behavior analysis.",
    longDescription: "MiniFW-AI School secures learning networks with profiles for labs, classrooms, and guest Wi-Fi, while AI monitors traffic behavior to block threats without slowing teachers or students.",
    price: "Contact Sales",
    rating: 4.8,
    reviews: 275,
    features: [
      "AI-powered threat detection and policy enforcement",
      "Real-time network monitoring with alerting",
      "Deep Packet Inspection with sector presets",
      "VPN and remote access security",
      "24/7 Security Operations Center ready",
      "Easy deployment with guided setup"
    ],
    specifications: {
      "Throughput": "5 Gbps",
      "Concurrent Sessions": "250,000",
      "VPN Tunnels": "1,000",
      "Form Factor": "Desktop / 1U",
      "High Availability": "Active/Passive"
    },
    benefits: [
      "Sector-tuned firewall policies out of the box",
      "Reduces breach risk with AI behavioral analysis",
      "Fast deployment without specialist teams"
    ],
    icon: Shield,
    badge: "Sector Edition",
    image: "/products/Archangel.png",
    gallery: [
      "/api/placeholder/800/400",
      "/api/placeholder/600/400",
      "/api/placeholder/600/400"
    ],
    downloadUrl: "/products/MiniFW-AI_School.pdf",
    demoUrl: "#"
  }
  ,
  {
    id: 14,
    slug: "ritapi-v-sentinel",
    name: "RitAPI V-Sentinel",
    category: "API Security",
    description: "Inline API sentinel that extends RitAPI with advanced anomaly detection, bot defense, and adaptive rate controls.",
    longDescription: "RitAPI V-Sentinel is the next evolution of RitAPI, delivering inline protection for modern APIs and microservices. It blends signatureless anomaly detection with bot defense, adaptive rate limiting, and real-time threat intel to shield sensitive endpoints without impacting latency.",
    price: "Contact Sales",
    rating: 4.9,
    reviews: 520,
    features: [
      "Adaptive anomaly detection for APIs and microservices",
      "Bot mitigation with behavioral scoring",
      "Inline rate limiting and abuse throttling",
      "OWASP API Top 10 coverage with custom rules",
      "mTLS, JWT, and key-based access enforcement",
      "Real-time dashboards and alerting"
    ],
    specifications: {
      "Request Processing": "1M requests/second",
      "SSL Throughput": "5 Gbps",
      "Detection Accuracy": "99.9%",
      "Latency Overhead": "<1ms",
      "Rule Updates": "Real-time",
      "Supported Protocols": "HTTP/HTTPS/WebSocket",
      "Integration": "REST/gRPC, Service Mesh Friendly"
    },
    benefits: [
      "Stops API abuse and bot traffic before it escalates",
      "Protects sensitive endpoints with minimal latency",
      "Adapts quickly to new attack patterns without downtime"
    ],
    icon: Eye,
    badge: "Premium",
    image: "/products/RitAPI.png",
    gallery: [
      "/api/placeholder/800/400",
      "/api/placeholder/600/400",
      "/api/placeholder/600/400"
    ],
    downloadUrl: "/products/RitAPI V-Sentinel.pdf",
    demoUrl: "#"
  }
  ,
  {
    id: 15,
    slug: "contract-risk-analyzer",
    name: "Contract Risk Analyzer",
    category: "Legal AI",
    description: "AI Legal Intelligence",
    longDescription: "Contract Risk Analyzer dari Sydeco menggunakan kecerdasan buatan untuk menganalisis dokumen kontrak secara mendalam. Sistem ini mengenali pola klausul berbahaya, abusif, atau yang hilang; memberikan skor risiko keseluruhan; dan menghasilkan laporan PDF yang siap digunakan oleh tim hukum, pengadaan, dan manajemen risiko. Mendukung berbagai bahasa dan dapat beroperasi sepenuhnya secara offline untuk keamanan data tertinggi.",
    price: "Rp 250.000 – Rp 500.000",
    priceIdr: 250000,
    rating: 4.8,
    reviews: 180,
    features: [
      "Upload Contract",
      "Risk Score",
      "Missing Clauses",
      "Dangerous Clauses",
      "Abusive Clauses",
      "PDF Report",
      "Multi-Language"
    ],
    specifications: {
      "Input Formats": "PDF, DOCX",
      "Output": "PDF Report",
      "Languages": "Multi-Language",
      "Processing": "Online & Offline",
      "Risk Scoring": "Automated",
      "Deployment": "On-Prem / Cloud"
    },
    benefits: [
      "Hemat waktu review kontrak hingga 80%",
      "Identifikasi risiko sebelum penandatanganan",
      "Laporan profesional siap untuk audit",
      "Mendukung tim hukum, pengadaan, dan manajemen",
      "Aman untuk data sensitif — bisa beroperasi offline"
    ],
    icon: Package,
    badge: "Legal AI",
    image: "/products/Archangel.png",
    useIconInsteadOfImage: true,
    gallery: [
      "/api/placeholder/800/400",
      "/api/placeholder/600/400",
      "/api/placeholder/600/400"
    ],
    downloadUrl: "#",
    demoUrl: "https://sydeco.taplink.id/"
  },
  {
    id: 16,
    slug: "riskipso",
    name: "RISKIPSO",
    category: "Sovereign SOC-AI-SOAR",
    description: "Policy-guided security response with independent human review and traceable evidence.",
    longDescription: "RISKIPSO adalah inisiatif SOC-AI-SOAR berdaulat dari PT SYDECO untuk meninjau peristiwa keamanan, mengoordinasikan respons terkendali, dan memeriksa rekaman bukti. Menempatkan kendali manusia di pusat otoritas respons dengan dukungan AI penasihat Sydeco LightML dan verifikasi kebijakan eksplisit (saat ini dalam tahap persiapan).",
    price: "In Preparation",
    rating: 5.0,
    reviews: 0,
    features: [
      "Validated Security Events",
      "Policy-Guided Response",
      "Independent Human Review",
      "Bounded Action & Recovery",
      "Advisory AI through LightML",
      "Traceable Evidence & Cryptographic Hash",
      "Operator Visibility Console"
    ],
    specifications: {
      "Category": "Sovereign SOC-AI-SOAR",
      "Status": "In Preparation (Controlled Evaluation)",
      "AI Role": "Advisory Only (Sydeco LightML)",
      "Authority Model": "Independent Human Dual-Role Approval",
      "Action Scope": "Bounded & Reversible (Isolated Linux Scenarios)",
      "Deployment": "On-Premise / Locally Controlled Sovereign Workflows"
    },
    benefits: [
      "Mencegah tindakan remediasi otonom yang berisiko merusak sistem",
      "Pemisahan wewenang yang tegas antara pemohon dan penyetuju tindakan",
      "Observasi model AI LightML tanpa kebocoran data keluar",
      "Arsip bukti dan jejak keputusan yang dapat diaudit secara forensik"
    ],
    icon: ShieldCheck,
    badge: "In Preparation",
    image: "/products/riskipso-logo.png",
    useIconInsteadOfImage: false,
    gallery: [
      "/products/riskipso-logo.png",
      "/api/placeholder/600/400"
    ],
    downloadUrl: "#",
    demoUrl: "https://sydeco.taplink.id/"
  },
  {
    id: 16,
    slug: "riskipso",
    name: "RISKIPSO",
    category: "Risk Governance",
    description: "AI Risk Governance & Compliance Platform - in preparation",
    longDescription: "RISKIPSO dari Sydeco merupakan platform tata kelola risiko dan kepatuhan mutakhir berbasis kecerdasan buatan. Dirancang untuk membantu organisasi melakukan evaluasi risiko komprehensif, pemantauan kepatuhan regulasi otomatis, serta perlindungan postur digital perusahaan (dalam tahap persiapan).",
    price: "In Preparation",
    rating: 5.0,
    reviews: 0,
    features: [
      "Automated Risk Assessment",
      "Regulatory Compliance Mapping",
      "Real-time Vulnerability Posture",
      "AI Threat & Risk Analytics",
      "Comprehensive Audit Trails",
      "Sovereignty & Privacy Assurance"
    ],
    specifications: {
      "Platform": "RISKIPSO Core",
      "Status": "In Preparation",
      "Deployment": "On-Premise / Local Infrastructure",
      "Compliance Standards": "ISO 27001, GDPR, UU PDP",
      "Ecosystem": "Sydeco Security Suite"
    },
    benefits: [
      "Visibilitas risiko digital menyeluruh secara real-time",
      "Otomatisasi pemetaan kepatuhan standar internasional dan nasional",
      "Deteksi dini potensi risiko dan kerentanan tata kelola",
      "Kedaulatan digital dan keamanan data 100% tanpa ketergantungan cloud asing"
    ],
    icon: ShieldCheck,
    badge: "In Preparation",
    image: "/products/Archangel.png",
    useIconInsteadOfImage: true,
    gallery: [
      "/api/placeholder/800/400",
      "/api/placeholder/600/400",
      "/api/placeholder/600/400"
    ],
    downloadUrl: "#",
    demoUrl: "https://sydeco.taplink.id/"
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
