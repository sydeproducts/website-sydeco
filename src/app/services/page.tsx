import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Poppins } from "next/font/google";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Shield, 
  Lock, 
  Eye, 
  AlertTriangle, 
  Users,
  Server,
  Cloud,
  Smartphone,
  FileText,
  Settings,
  CheckCircle,
  ArrowRight
} from "lucide-react";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const mainServices = [
  {
    id: 1,
    title: "Network Security",
    description: "Comprehensive network protection with advanced firewall solutions, intrusion detection systems, and network monitoring to safeguard your infrastructure.",
    icon: Shield,
    features: [
      "Next-Generation Firewall (NGFW)",
      "Intrusion Detection & Prevention",
      "Network Segmentation",
      "VPN Solutions",
      "Network Access Control"
    ],
    pricing: "Starting from $2,500/month"
  },
  {
    id: 2,
    title: "Data Encryption & Protection",
    description: "End-to-end encryption solutions protecting sensitive data across all platforms, ensuring compliance with international data protection standards.",
    icon: Lock,
    features: [
      "End-to-End Encryption",
      "Database Encryption",
      "File & Email Encryption",
      "Key Management Systems",
      "Data Loss Prevention (DLP)"
    ],
    pricing: "Starting from $1,800/month"
  },
  {
    id: 3,
    title: "24/7 Threat Monitoring",
    description: "Round-the-clock security operations center with real-time threat detection, analysis, and response to protect against evolving cyber threats.",
    icon: Eye,
    features: [
      "24/7 SOC Monitoring",
      "Real-time Threat Detection",
      "Security Information & Event Management (SIEM)",
      "Threat Intelligence",
      "Automated Response Systems"
    ],
    pricing: "Starting from $3,200/month"
  },
  {
    id: 4,
    title: "Incident Response",
    description: "Rapid incident response and forensic analysis to minimize security breaches, containing threats and ensuring quick recovery.",
    icon: AlertTriangle,
    features: [
      "Emergency Response Team",
      "Digital Forensics",
      "Incident Containment",
      "Recovery Planning",
      "Post-Incident Analysis"
    ],
    pricing: "Starting from $5,000/incident"
  },
  {
    id: 5,
    title: "Security Training & Awareness",
    description: "Comprehensive cybersecurity awareness training programs for organizations to build a security-conscious culture.",
    icon: Users,
    features: [
      "Employee Security Training",
      "Phishing Simulation",
      "Security Awareness Programs",
      "Compliance Training",
      "Executive Security Briefings"
    ],
    pricing: "Starting from $150/employee"
  },
  {
    id: 6,
    title: "Cloud Security",
    description: "Comprehensive cloud security solutions to protect your cloud infrastructure, applications, and data across multiple cloud platforms.",
    icon: Cloud,
    features: [
      "Cloud Security Assessment",
      "Multi-Cloud Protection",
      "Container Security",
      "Cloud Access Security Broker (CASB)",
      "Cloud Compliance Management"
    ],
    pricing: "Starting from $2,000/month"
  }
];

const additionalServices = [
  {
    icon: Server,
    title: "Vulnerability Assessment",
    description: "Comprehensive security assessments to identify and remediate vulnerabilities in your systems."
  },
  {
    icon: Smartphone,
    title: "Mobile Security",
    description: "Protect your mobile devices and applications with advanced mobile security solutions."
  },
  {
    icon: FileText,
    title: "Compliance Management",
    description: "Ensure compliance with industry standards like ISO 27001, GDPR, PCI-DSS, and more."
  },
  {
    icon: Settings,
    title: "Security Consulting",
    description: "Expert cybersecurity consultation to develop comprehensive security strategies for your business."
  }
];

const processSteps = [
  {
    step: "01",
    title: "Security Assessment",
    description: "We conduct a thorough assessment of your current security posture and identify potential vulnerabilities."
  },
  {
    step: "02",
    title: "Strategy Development",
    description: "Our experts develop a customized security strategy tailored to your business needs and risk profile."
  },
  {
    step: "03",
    title: "Implementation",
    description: "We implement the security solutions with minimal disruption to your business operations."
  },
  {
    step: "04",
    title: "Monitoring & Support",
    description: "Continuous monitoring and support to ensure your security measures remain effective against evolving threats."
  }
];

export default function ServicesPage() {
  return (
    <div className="font-sans">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }} />   
        </div>

        <div className="container mx-auto px-8 lg:px-16 xl:px-24 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <Badge variant="secondary" className="w-fit mb-6">
              <span className="text-orange-500 font-semibold">Our Services</span>
            </Badge>
            
            <h1 className={`${poppins.className} text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight`}>
              Comprehensive
              <br />
              <span className="text-orange-500">Cybersecurity Solutions</span>
            </h1>
            
            <p className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl mx-auto">
              Protect your business with our comprehensive suite of cybersecurity services designed to defend against evolving threats and ensure business continuity.
            </p>
          </div>
        </div>
      </section>

      {/* Main Services */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="text-center mb-16">
            <h2 className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}>
              Core Security Services
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Our flagship cybersecurity services provide comprehensive protection for your digital infrastructure.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {mainServices.map((service) => {
              const IconComponent = service.icon;
              return (
                <Card key={service.id} className="p-8 hover:shadow-xl transition-all duration-300 group">
                  <div className="flex items-start space-x-4 mb-6">
                    <div className="w-16 h-16 bg-orange-500/10 rounded-2xl flex items-center justify-center group-hover:bg-orange-500/20 transition-all duration-300 flex-shrink-0">
                      <IconComponent className="h-8 w-8 text-orange-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
                        {service.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                        {service.description}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4 mb-6">
                    <h4 className="font-semibold text-gray-900 dark:text-white">Key Features:</h4>
                    <ul className="space-y-2">
                      {service.features.map((feature, index) => (
                        <li key={index} className="flex items-center space-x-3">
                          <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                          <span className="text-gray-600 dark:text-gray-400">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center justify-between pt-6 border-t border-gray-200 dark:border-gray-700">
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Pricing</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">{service.pricing}</p>
                    </div>
                    <Button className="bg-orange-500 hover:bg-orange-600 text-white">
                      Learn More
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Additional Services */}
      <section className="py-20 bg-gray-900 dark:bg-black">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="w-fit mb-6 bg-orange-500/20 border-orange-500/30">
              <span className="text-orange-400 font-semibold">Additional Services</span>
            </Badge>
            
            <h2 className={`${poppins.className} text-4xl lg:text-5xl font-bold text-white mb-6`}>
              Specialized Security Solutions
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {additionalServices.map((service, index) => {
              const IconComponent = service.icon;
              return (
                <Card key={index} className="p-6 bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300 group text-center">
                  <div className="w-16 h-16 bg-orange-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-orange-500/30 transition-all duration-300">
                    <IconComponent className="h-8 w-8 text-orange-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">
                    {service.title}
                  </h3>
                  <p className="text-gray-400 text-sm">
                    {service.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="w-fit mb-6">
              <span className="text-orange-500 font-semibold">Our Process</span>
            </Badge>
            
            <h2 className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}>
              How We Secure Your Business
            </h2>
            
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Our proven methodology ensures comprehensive security implementation tailored to your specific business needs.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {processSteps.map((step, index) => (
              <Card key={index} className="p-6 text-center hover:shadow-lg transition-all duration-300">
                <div className="w-16 h-16 bg-orange-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                  {step.step}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                  {step.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  {step.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="text-center max-w-4xl mx-auto">
            <h2 className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}>
              Ready to Secure Your Business?
            </h2>
            
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
              Get in touch with our cybersecurity experts to discuss your security needs and discover how we can protect your digital assets.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-6 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300">
                Get Free Security Assessment
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                className="border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 px-8 py-6 rounded-full text-lg font-semibold transition-all duration-300"
              >
                Contact Sales Team
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 pt-16 border-t border-gray-200 dark:border-gray-700">
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-500 mb-2">24/7</div>
                <div className="text-gray-600 dark:text-gray-400 text-sm">Security Monitoring</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">99.9%</div>
                <div className="text-gray-600 dark:text-gray-400 text-sm">Uptime Guarantee</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-500 mb-2">500+</div>
                <div className="text-gray-600 dark:text-gray-400 text-sm">Protected Clients</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
