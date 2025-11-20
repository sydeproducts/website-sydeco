import Navbar from "@/components/navbar";
import Hero from "@/components/hero";
// import Team from "@/components/team";
import Services from "@/components/services";
import CustomerStories from "@/components/customer-stories";
import CTASection from "@/components/cta-section";
import NewsletterSection from "@/components/newsletter-section";
import Footer from "@/components/footer";
import HomePopup from "@/components/home-popup";

export default function Home() {
  return (
    <div className="font-sans">
      <HomePopup />
      <Navbar />
      <Hero />
      <Services />
      <CustomerStories />
      <CTASection />
      <NewsletterSection />
      <Footer />
    </div>
  );
}
