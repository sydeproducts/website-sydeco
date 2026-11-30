import type { Metadata } from "next";
import { LegalDocument, type LegalSection } from "@/components/ledger/legal-document";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How PT Sydeco handles on-premise data ownership, purchase confidentiality, and direct communications.",
});

const sections: LegalSection[] = [
  {
    number: "01.",
    title: "On-premises data ownership",
    paragraphs: [
      "In general we never collect your personal data when you visit our websites or when you buy a product of PT SYDECO because you are the owner of the servers that will be installed in your premises and in which you will enter any data, private or not that you want.",
      "PT SYDECO has no access to such data and in general to any device that is sold except the automatic update of the firewalls.",
    ],
  },
  {
    number: "02.",
    title: "Confidentiality of purchase details",
    paragraphs: [
      "However data that you are giving when buying a product of PT SYDECO, such as your address, name, phone number or email address and bank references are deemed confidential and are never used by any third party or even by PT SYDECO unless you authorize such use as stipulated in the next section. They are kept safely in our company and will never leave it unless you claim to have them back.",
    ],
  },
  {
    number: "03.",
    title: "Communications and opt-out",
    paragraphs: [
      "You agree that we use your phone numbers and email addresses, to be able to contact you, send information on products and services that you might have interests on, or invite you to our promotions or surveys. You may request us to no longer use your Data for promotions or surveys by contacting our email address info@sydecloud.com.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy policy"
      lead="We value your privacy and are committed to protecting the personal information you provide to us. This privacy policy explains how we collect, use, and protect your data."
      lastUpdated="PT SYDECO · PRIVACY POLICY"
      sections={sections}
      contactEmail={{
        label: "Contact us",
        intro:
          "If you have other inquiries, comments, or suggestions, please send them via email to",
        email: "info@sydecloud.com",
      }}
    />
  );
}
