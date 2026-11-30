import type { Metadata } from "next";
import { LegalDocument, type LegalSection } from "@/components/ledger/legal-document";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Use",
  description:
    "Terms and conditions governing access to PT Sydeco websites, documentation, and product specifications.",
});

const sections: LegalSection[] = [
  {
    number: "01.",
    title: "Acceptance of terms",
    paragraphs: [
      "Your access to and use of this site is subject to the following terms and conditions and all applicable laws. By accessing and using this site, you accept the following terms and conditions, without limitation or qualification.",
    ],
  },
  {
    number: "02.",
    title: "Property and trademarks",
    paragraphs: [
      "Unless otherwise stated, the contents of this site including, but not limited to, the text and images contained herein and their arrangement are the property of PT SYDECO. All trademarks used or referred to in this website are the property of their respective owners.",
    ],
  },
  {
    number: "03.",
    title: "Intellectual property and permitted use",
    paragraphs: [
      "Nothing contained in this site shall be construed as conferring by implication, estoppels, or otherwise, any license or right to any copyright, patent, trademark or other proprietary interest of PT SYDECO or any third party. This site and the content provided in this site, including, but not limited to, graphic images, audio, video, html code, buttons, and text, may not be copied, reproduced, republished, uploaded, posted, transmitted, or distributed in any way, without the prior written consent of PT SYDECO, except that you may download, display, and print one copy of the materials on any single computer solely for your personal, non-commercial use, provided that you do not modify the material in any way and you keep intact all copyright, trademark, and other proprietary notices.",
    ],
  },
  {
    number: "04.",
    title: "Informational purpose and external links",
    paragraphs: [
      "The information provided on this site is free of charge and for informational purposes only, and does not create by themselves a business or professional services relationship between you and PT SYDECO. Links on this site may lead to services or sites not operated by PT SYDECO. No judgment or warranty is made with respect to such other services or sites and PT SYDECO takes no responsibility for such other sites or services. A link to another site or service is not an endorsement of that site or service. Any use you make of the information provided on this site, or any site or service linked to by this site, is at your own risk.",
    ],
  },
  {
    number: "05.",
    title: "Disclaimer and limitation of liability",
    paragraphs: [
      "This site and its contents are provided \"as is\" and PT SYDECO makes no representation or warranty of any kind with respect to this site or any site or service accessible through this site. PT SYDECO expressly disclaims all express and implied warranties including, but not limited to, the implied warranties of merchantability, fitness for a particular purpose, title, and non-infringement. In no event will PT SYDECO be liable to any party for any direct, indirect, incidental, special, exemplary, consequential, or other damages (including, but not limited to, lost profits, business interruption, loss of programs or data) without regard to the form of action and whether in contract, tort, negligence, strict liability, or otherwise, arising out of or in connection with this site, any content on or accessed through this site or any site service linked to, or any copying, displaying, or use thereof.",
    ],
  },
  {
    number: "06.",
    title: "Governing law and jurisdiction",
    paragraphs: [
      "PT SYDECO maintains this site in INDONESIA and you agree that these terms of use and any legal action or proceeding relating to this site shall take place in INDONESIA and be governed by the laws of INDONESIA, without regard to where in the world you are located, or from where in the world you visited this site. Only Indonesian or French language will be used.",
    ],
  },
  {
    number: "07.",
    title: "Compliance and submissions",
    paragraphs: [
      "You are responsible for complying with the laws of the jurisdiction from which you are accessing this site and you agree that you will not access or use the information on this site in violation of such laws. Unless expressly stated otherwise herein, any information submitted by you through this site shall be deemed non-confidential and non-proprietary.",
      "You represent that you have the lawful right to submit such information and agree that you will not submit any information unless you are legally entitled to do so. Because of the open nature of the Internet, we recommend that you not submit information you consider confidential using the website.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms of use"
      lead="By using PT. Sydeco services, you agree to the following terms and conditions. Please read carefully before using our services."
      lastUpdated="PT SYDECO · TERMS OF USE · INDONESIA"
      sections={sections}
      notice={{
        title: "Important notice",
        body: "By using PT. Sydeco services, you acknowledge that you have read, understood, and agree to all applicable terms and conditions.",
      }}
    />
  );
}
