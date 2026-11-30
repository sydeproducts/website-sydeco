export interface CoreService {
  num: string;
  title: string;
  description: string;
  features: string[];
}

export interface AdditionalService {
  num: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
}

export const mainServices: CoreService[] = [
  {
    num: "01",
    title: "Network Security",
    description:
      "Comprehensive network protection with advanced firewall solutions, intrusion detection systems, and network monitoring to safeguard your infrastructure.",
    features: [
      "Deep-Inspection Firewall (NGFW)",
      "Intrusion Detection & Prevention",
      "Network Segmentation",
      "VPN Solutions",
      "Network Access Control",
    ],
  },
  {
    num: "02",
    title: "Data Encryption & Protection",
    description:
      "End-to-end encryption solutions protecting sensitive data across all platforms, ensuring compliance with international data protection standards.",
    features: [
      "End-to-End Encryption",
      "Database Encryption",
      "File & Email Encryption",
      "Key Management Systems",
      "Data Loss Prevention (DLP)",
    ],
  },
  {
    num: "03",
    title: "24/7 Threat Monitoring",
    description:
      "Round-the-clock security operations center with real-time threat detection, analysis, and response to protect against evolving cyber threats.",
    features: [
      "24/7 SOC Monitoring",
      "Real-time Threat Detection",
      "Security Information & Event Management (SIEM)",
      "Threat Intelligence",
      "Automated Response Systems",
    ],
  },
  {
    num: "04",
    title: "Incident Response",
    description:
      "Rapid incident response and forensic analysis to minimize security breaches, containing threats and ensuring quick recovery.",
    features: [
      "Emergency Response Team",
      "Digital Forensics",
      "Incident Containment",
      "Recovery Planning",
      "Post-Incident Analysis",
    ],
  },
  {
    num: "05",
    title: "Security Training & Awareness",
    description:
      "Comprehensive cybersecurity awareness training programs for organizations to build a security-conscious culture.",
    features: [
      "Employee Security Training",
      "Phishing Simulation",
      "Security Awareness Programs",
      "Compliance Training",
      "Executive Security Briefings",
    ],
  },
  {
    num: "06",
    title: "Cloud Security",
    description:
      "Comprehensive cloud security solutions to protect your cloud infrastructure, applications, and data across multiple cloud platforms.",
    features: [
      "Cloud Security Assessment",
      "Multi-Cloud Protection",
      "Container Security",
      "Cloud Access Security Broker (CASB)",
      "Cloud Compliance Management",
    ],
  },
];

export const additionalServices: AdditionalService[] = [
  {
    num: "01",
    title: "Vulnerability Assessment",
    description:
      "Comprehensive security assessments to identify and remediate vulnerabilities in your systems.",
  },
  {
    num: "02",
    title: "Mobile Security",
    description:
      "Protect your mobile devices and applications with advanced mobile security solutions.",
  },
  {
    num: "03",
    title: "Compliance Management",
    description:
      "Ensure compliance with industry standards like ISO 27001, GDPR, PCI-DSS, and more.",
  },
  {
    num: "04",
    title: "Security Consulting",
    description:
      "Expert cybersecurity consultation to develop comprehensive security strategies for your business.",
  },
];

export const processSteps: ProcessStep[] = [
  {
    step: "01",
    title: "Security Assessment",
    description:
      "We conduct a thorough assessment of your current security posture and identify potential vulnerabilities.",
  },
  {
    step: "02",
    title: "Strategy Development",
    description:
      "Our experts develop a customized security strategy tailored to your business needs and risk profile.",
  },
  {
    step: "03",
    title: "Implementation",
    description:
      "We implement the security solutions with minimal disruption to your business operations.",
  },
  {
    step: "04",
    title: "Monitoring & Support",
    description:
      "Continuous monitoring and support to ensure your security measures remain effective against evolving threats.",
  },
];
