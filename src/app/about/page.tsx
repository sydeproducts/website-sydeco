import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Poppins } from "next/font/google";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Shield, Users, Award, Target, CheckCircle, Globe } from "lucide-react";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const teamMembers = [
  {
    id: 1,
    name: "John Anderson",
    role: "Security Architect",
    experience: "15+ years",
    expertise: "Network Security, Penetration Testing",
    image: "/api/placeholder/120/120",
  },
  {
    id: 2,
    name: "Sarah Wilson",
    role: "SOC Manager",
    experience: "12+ years",
    expertise: "Threat Detection, Incident Response",
    image: "/api/placeholder/120/120",
  },
  {
    id: 3,
    name: "Michael Chen",
    role: "Penetration Tester",
    experience: "10+ years",
    expertise: "Ethical Hacking, Vulnerability Assessment",
    image: "/api/placeholder/120/120",
  },
  {
    id: 4,
    name: "Emma Rodriguez",
    role: "Compliance Officer",
    experience: "8+ years",
    expertise: "ISO 27001, GDPR Compliance",
    image: "/api/placeholder/120/120",
  },
  {
    id: 5,
    name: "David Kumar",
    role: "Cybersecurity Analyst",
    experience: "7+ years",
    expertise: "Malware Analysis, Digital Forensics",
    image: "/api/placeholder/120/120",
  },
  {
    id: 6,
    name: "Lisa Zhang",
    role: "Security Consultant",
    experience: "9+ years",
    expertise: "Risk Assessment, Security Architecture",
    image: "/api/placeholder/120/120",
  },
];

const achievements = [
  {
    icon: Award,
    title: "ISO 27001 Certified",
    description: "Internationally recognized information security management standards"
  },
  {
    icon: Shield,
    title: "99.9% Security Uptime",
    description: "Proven track record of maintaining robust security infrastructure"
  },
  {
    icon: Users,
    title: "500+ Clients Protected",
    description: "Successfully secured enterprises across various industries"
  },
  {
    icon: Globe,
    title: "Regional Coverage",
    description: "Serving clients across Southeast Asia with 24/7 support"
  }
];

const milestones = [
  {
    year: "2009",
    title: "Company Founded",
    description: "PT. Sydeco established with a vision to secure digital infrastructure"
  },
  {
    year: "2012",
    title: "First Major Contract",
    description: "Secured our first enterprise client in financial services sector"
  },
  {
    year: "2015",
    title: "ISO 27001 Certification",
    description: "Achieved international security management certification"
  },
  {
    year: "2018",
    title: "24/7 SOC Launch",
    description: "Launched our Security Operations Center for round-the-clock monitoring"
  },
  {
    year: "2020",
    title: "Cloud Security Expansion",
    description: "Expanded services to include comprehensive cloud security solutions"
  },
  {
    year: "2024",
    title: "AI-Powered Threat Detection",
    description: "Integrated advanced AI and machine learning for threat detection"
  }
];

export default function AboutPage() {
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
              <span className="text-orange-500 font-semibold">About PT. Sydeco</span>
            </Badge>
            
            <h1 className={`${poppins.className} text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight`}>
              Trusted Cybersecurity Partner
              <br />
              <span className="text-orange-500">Since 2009</span>
            </h1>
            
            <p className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl mx-auto">
              We are dedicated to protecting businesses from evolving cyber threats through comprehensive security solutions, expert consultation, and cutting-edge technology.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div>
                <h2 className={`${poppins.className} text-4xl font-bold text-gray-900 dark:text-white mb-6`}>
                  Our Mission
                </h2>
                <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
                  To empower businesses with robust cybersecurity solutions that protect their digital assets, ensure compliance, and enable secure digital transformation in an ever-evolving threat landscape.
                </p>
              </div>
              
              <div>
                <h2 className={`${poppins.className} text-4xl font-bold text-gray-900 dark:text-white mb-6`}>
                  Our Vision
                </h2>
                <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
                  To be the leading cybersecurity partner in Southeast Asia, known for our innovation, expertise, and unwavering commitment to protecting our clients' digital future.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              {achievements.map((achievement, index) => {
                const IconComponent = achievement.icon;
                return (
                  <Card key={index} className="p-6 text-center hover:shadow-lg transition-all duration-300">
                    <div className="w-16 h-16 bg-orange-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <IconComponent className="h-8 w-8 text-orange-500" />
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                      {achievement.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {achievement.description}
                    </p>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Company Timeline */}
      <section className="py-20 bg-gray-900 dark:bg-black">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="w-fit mb-6 bg-orange-500/20 border-orange-500/30">
              <span className="text-orange-400 font-semibold">Our Journey</span>
            </Badge>
            
            <h2 className={`${poppins.className} text-4xl lg:text-5xl font-bold text-white mb-6`}>
              15 Years of Security Excellence
            </h2>
          </div>

          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-orange-500 to-blue-600 hidden lg:block"></div>
            
            <div className="space-y-12">
              {milestones.map((milestone, index) => (
                <div key={index} className={`flex items-center ${index % 2 === 0 ? 'lg:flex-row-reverse' : ''} flex-col lg:flex-row`}>
                  <div className={`lg:w-1/2 ${index % 2 === 0 ? 'lg:pl-12' : 'lg:pr-12'}`}>
                    <Card className="p-6 bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300">
                      <div className="flex items-center space-x-4 mb-4">
                        <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center">
                          <span className="text-white font-bold text-sm">{milestone.year}</span>
                        </div>
                        <h3 className="text-xl font-semibold text-white">{milestone.title}</h3>
                      </div>
                      <p className="text-gray-300">{milestone.description}</p>
                    </Card>
                  </div>
                  
                  {/* Timeline dot */}
                  <div className="hidden lg:block w-4 h-4 bg-orange-500 rounded-full border-4 border-gray-900 z-10"></div>
                  
                  <div className="lg:w-1/2"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="w-fit mb-6">
              <span className="text-orange-500 font-semibold">Our Team</span>
            </Badge>
            
            <h2 className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}>
              Security Experts You Can Trust
            </h2>
            
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Our team consists of certified cybersecurity professionals with decades of combined experience in protecting enterprises from sophisticated cyber threats.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {teamMembers.map((member) => (
              <Card key={member.id} className="p-6 text-center hover:shadow-xl transition-all duration-300 group">
                <div className="relative mb-6">
                  <div className="w-24 h-24 mx-auto rounded-full overflow-hidden bg-gradient-to-br from-orange-400 to-blue-500 p-1">
                    <div className="w-full h-full rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                      <div className="w-16 h-16 bg-gray-400 dark:bg-gray-600 rounded-full opacity-60"></div>
                    </div>
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
                </div>
                
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
                  {member.name}
                </h3>
                <p className="text-orange-500 font-medium mb-2">{member.role}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{member.experience}</p>
                <p className="text-sm text-gray-500 dark:text-gray-500">{member.expertise}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="w-fit mb-6">
              <span className="text-orange-500 font-semibold">Our Values</span>
            </Badge>
            
            <h2 className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6`}>
              What Drives Us Forward
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Shield,
                title: "Security First",
                description: "We prioritize security in every solution we deliver, ensuring the highest level of protection for our clients."
              },
              {
                icon: Target,
                title: "Excellence",
                description: "We strive for excellence in all our services, continuously improving our capabilities and expertise."
              },
              {
                icon: Users,
                title: "Client Focus",
                description: "Our clients' success is our success. We build long-term partnerships based on trust and results."
              },
              {
                icon: CheckCircle,
                title: "Integrity",
                description: "We conduct business with the highest ethical standards and transparency in all our interactions."
              }
            ].map((value, index) => {
              const IconComponent = value.icon;
              return (
                <div key={index} className="text-center space-y-4">
                  <div className="w-16 h-16 bg-orange-500/10 rounded-2xl flex items-center justify-center mx-auto">
                    <IconComponent className="h-8 w-8 text-orange-500" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {value.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
