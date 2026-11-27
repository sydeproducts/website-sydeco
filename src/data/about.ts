export interface BoardMember {
  id: number;
  name: string;
  role: { en: string; fr: string; id: string };
  image: string;
}

export interface AchievementRecord {
  date: string;
  title: string;
  description: string;
  image: string;
}

export interface TimelineMilestone {
  year: string;
  title: string;
  description: string;
}

export interface PartnerRecord {
  name: string;
  image: string;
}

export const boardMembers: BoardMember[] = [
  {
    id: 1,
    name: "Patrick HOUYOUX, LL.M.",
    role: {
      en: "President-Director & major shareholder",
      fr: "Président-Directeur et actionnaire principal",
      id: "Presiden Direktur & pemegang saham utama",
    },
    image: "/person/patrick-haouyux.png",
  },
  {
    id: 2,
    name: "Rizal Hendra Wardana",
    role: {
      en: "Chief Executive Officer",
      fr: "Directeur Général",
      id: "Chief Executive Officer",
    },
    image: "/person/rizal-hendra-wardana.jpg",
  },
  {
    id: 3,
    name: "Sydney Guy Patrick HOUYOUX",
    role: {
      en: "Deputy Director",
      fr: "Directeur Adjoint",
      id: "Wakil Direktur",
    },
    image: "/person/sydney-guy.png",
  },
  {
    id: 4,
    name: "Arya Khoirul Hammam",
    role: {
      en: "Shareholder",
      fr: "Actionnaire",
      id: "Pemegang Saham",
    },
    image: "/person/arya-khoirul-hammam.png",
  },
  {
    id: 5,
    name: "Prof. Dr. Ir. Ali Agus, DAA., DEA., IPU., ASEAN Eng.",
    role: {
      en: "Commissioner and shareholder",
      fr: "Commissaire et actionnaire",
      id: "Komisaris dan pemegang saham",
    },
    image: "/person/ali-agus.png",
  },
];

export const achievements: AchievementRecord[] = [
  {
    date: "2025",
    title: "PT SYDECO attended ICSS 2025",
    image: "/achievements/icss-2025.jpg",
    description:
      "PT SYDECO was invited as a guest speaker on cybersecurity, sharing hands-on experience strengthening digital defenses and best practices for countering cyber threats, with Mr. Patrick speaking with Prof. Dr. Pratikno, M.Soc.Sc., Coordinating Minister for Human Development and Cultural Affairs of the Republic of Indonesia, and the guests.",
  },
  {
    date: "2016 · 2019",
    title: "PT SYDECO has signed an MOU with UGM & AMIKOM",
    image: "/achievements/signed-mou.jpg",
    description:
      "UGM (Gadjah Mada University) Faculty of Animal Science and AMIKOM Yogyakarta University established a center of excellence for research on artificial intelligence and its applications in IT security on November 10, 2016 and UGM (Gadjah Mada University) Faculty of Engineering, December 23, 2019.",
  },
  {
    date: "2017",
    title: "CeBIT Hanover Participant",
    image: "/achievements/cebit-hanover.jpg",
    description:
      "PT SYDECO has also been invited by the Ministry of Industry to present SSP in the Indonesian Pavilion in CeBIT Hanover 2017.",
  },
  {
    date: "2016",
    title: "e2eCommerce Indonesia Participant",
    image: "/achievements/e2ecommerce-indonesia.jpg",
    description:
      "PT SYDECO has participated to e2eCommerce Indonesia 2016. H.E. Mr. Patrick HERMAN, Ambassador of the King of Belgium in Jakarta, was there with the team.",
  },
  {
    date: "2017",
    title: "COMMUNICASIA SINGAPORE Participant",
    image: "/achievements/communicasia-singapore.jpg",
    description:
      "PT SYDECO has been invited by the Ministry of Industry to present SSP in the Indonesian Pavilion in CommunicAsia Singapore 2017.",
  },
  {
    date: "2016",
    title: "Launching SmartCooperative 'Saving & Loan', 8th November 2016",
    image: "/achievements/smart-cooperative.jpg",
    description:
      "Early in 2016, PT SYDECO has been invited to create the program for the cooperative in Indonesia using SSP as way of payment. The program has been officially launched last 11 August 2016 in Yogyakarta with the participation of the Ministry of Cooperatives.",
  },
];

export const timelineMilestones: TimelineMilestone[] = [
  {
    year: "2013",
    title: "Company Founded",
    description:
      "PT. Sydeco established in Yogyakarta 20 December 2013, focus on IT security.",
  },
  {
    year: "2016",
    title: "SSP",
    description:
      "To protect all mobile transactions against cyber attacks and hackers' activity.",
  },
  {
    year: "2017",
    title: "SST",
    description: "Post-quantum encryption system without keys.",
  },
  {
    year: "2018",
    title: "Archangel",
    description:
      "Next Generation Firewall with Antivirus, Artificial Intelligence and VPN server.",
  },
  {
    year: "2019",
    title: "Sydecloud",
    description:
      "No third party. Your personal home private cloud. You share your data with whom you want in total security.",
  },
  {
    year: "2021",
    title: "SP-One",
    description: "The ultimate protection of source codes and programs.",
  },
  {
    year: "2021",
    title: "SydeChat",
    description: "Professional messenger, end-to-end zero trust.",
  },
  {
    year: "2025",
    title: "SecMonitor",
    description:
      "Security monitoring and reporting of all activities in your network.",
  },
  {
    year: "2025",
    title: "RitAPI",
    description: "Comprehensive Web Application Firewall.",
  },
];

export const partners: PartnerRecord[] = [
  {
    name: "PLAI — Politeknik Artificial Intelligence Budi Mulia Dua",
    image: "/partner/PLAI-full-logo-vertikal_upscaled.png",
  },
  {
    name: "Madhava Technology",
    image: "/partner/Madhava detail logo_2.png",
  },
];
