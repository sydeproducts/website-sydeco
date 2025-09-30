"use client";

import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Badge } from "@/components/ui/badge";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
export default function TermsPage() {
  const heroRef = useRef(null);
  const sectionsRef = useRef(null);

  const heroInView = useInView(heroRef, { once: true, margin: "-100px" });
  const sectionsInView = useInView(sectionsRef, { once: true, margin: "-100px" });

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


  return (
    <div className="font-sans">
      <Navbar />
      
      {/* Hero Section */}
      <motion.section
        ref={heroRef}
        className="relative pt-32 pb-20 bg-gradient-to-br from-orange-50 via-white to-red-50 dark:from-gray-900 dark:via-gray-900 dark:to-orange-900/20 overflow-hidden"
        initial="hidden"
        animate={heroInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }} />
        </div>

        <div className="container mx-auto px-8 lg:px-16 xl:px-24 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div variants={itemVariants}>
              <Badge variant="secondary" className="w-fit mb-6">
                <span className="text-orange-500 font-semibold">Terms & Conditions</span>
              </Badge>
            </motion.div>
            
            <motion.h1
              className="text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight"
              variants={itemVariants}
            >
              Terms & Conditions<br />PT. Sydeco
            </motion.h1>
            
            <motion.p
              className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl mx-auto"
              variants={itemVariants}
            >
              By using PT. Sydeco services, you agree to the following terms and conditions. Please read carefully before using our services.
            </motion.p>
          </div>
        </div>
      </motion.section>

      {/* Terms Content */}
      <motion.section
        ref={sectionsRef}
        className="py-20 bg-white dark:bg-gray-900"
        initial="hidden"
        animate={sectionsInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <div className="max-w-4xl mx-auto">
            <motion.div
              variants={cardVariants}
              className="prose prose-lg max-w-none dark:prose-invert"
            >
              <div 
                className="text-gray-700 dark:text-gray-300 leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: `
                    <h5 align="justify">
                      Your access to and use of this site is subject to the following terms and conditions and all applicable laws. By accessing and using this site, you accept the following terms and conditions, without limitation or qualification.
                      <br>
                      <br>
                      Unless otherwise stated, the contents of this site including, but not limited to, the text and images contained herein and their arrangement are the property of PT SYDECO. All trademarks used or referred to in this website are the property of their respective owners.
                      <br>
                      <br>
                      Nothing contained in this site shall be construed as conferring by implication, estoppels, or otherwise, any license or right to any copyright, patent, trademark or other proprietary interest of PT SYDECO or any third party. This site and the content provided in this site, including, but not limited to, graphic images, audio, video, html code, buttons, and text, may not be copied, reproduced, republished, uploaded, posted, transmitted, or distributed in any way, without the prior written consent of PT SYDECO, except that you may download, display, and print one copy of the materials on any single computer solely for your personal, non-commercial use, provided that you do not modify the material in any way and you keep intact all copyright, trademark, and other proprietary notices.
                      <br>
                      <br>
                      The information provided on this site is free of charge and for informational purposes only, and does not create by themselves a business or professional services relationship between you and PT SYDECO. Links on this site may lead to services or sites not operated by PT SYDECO. No judgment or warranty is made with respect to such other services or sites and PT SYDECO takes no responsibility for such other sites or services. A link to another site or service is not an endorsement of that site or service. Any use you make of the information provided on this site, or any site or service linked to by this site, is at your own risk.
                      <br>
                      <br>
                      This site and its contents are provided "as is" and PT SYDECO makes no representation or warranty of any kind with respect to this site or any site or service accessible through this site. PT SYDECO expressly disclaims all express and implied warranties including, but not limited to, the implied warranties of merchantability, fitness for a particular purpose, title, and non-infringement. In no event will PT SYDECO be liable to any party for any direct, indirect, incidental, special, exemplary, consequential, or other damages (including, but not limited to, lost profits, business interruption, loss of programs or data) without regard to the form of action and whether in contract, tort, negligence, strict liability, or otherwise, arising out of or in connection with this site, any content on or accessed through this site or any site service linked to, or any copying, displaying, or use thereof.
                      <br>
                      <br>
                      PT SYDECO maintains this site in <b>INDONESIA</b> and you agree that these terms of use and any legal action or proceeding relating to this site shall take place in INDONESIA and be governed by the laws of INDONESIA, without regard to where in the world you are located, or from where in the world you visited this site. Only Indonesian or French language will be used.
                      <br>
                      <br>
                      You are responsible for complying with the laws of the jurisdiction from which you are accessing this site and you agree that you will not access or use the information on this site in violation of such laws. Unless expressly stated otherwise herein, any information submitted by you through this site shall be deemed non-confidential and non-proprietary. 
                      <br>
                      <br>
                      You represent that you have the lawful right to submit such information and agree that you will not submit any information unless you are legally entitled to do so. Because of the open nature of the Internet, we recommend that you not submit information you consider confidential using the website.
                    </h5>
                  `
                }}
              />
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Important Notice */}
      <motion.section
        className="py-16 bg-gradient-to-r from-orange-500 to-red-500"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <motion.div
            className="text-center text-white"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h3 className="text-2xl font-bold mb-4">Important Notice</h3>
            <p className="text-xl leading-relaxed max-w-3xl mx-auto">
              By using PT. Sydeco services, you acknowledge that you have read, understood, and agree to all applicable terms and conditions.
            </p>
          </motion.div>
        </div>
      </motion.section>

      {/* Last Updated Notice */}
      <motion.section
        className="py-16 bg-gray-50 dark:bg-gray-800"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
      >
        <div className="container mx-auto px-8 lg:px-16 xl:px-24">
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <p className="text-gray-500 dark:text-gray-400">
              Last updated: {new Date().toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </motion.div>
        </div>
      </motion.section>

      <Footer />
    </div>
  );
}
