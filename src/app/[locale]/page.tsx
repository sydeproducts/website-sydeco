import TopBanner from "@/components/top-banner";
import Navbar from "@/components/navbar";
import Hero from "@/components/hero";
import SectorSolutions from "@/components/sector-solutions";
import ProductFamily from "@/components/product-family";
import WhySydeco from "@/components/why-sydeco";
import CTASection from "@/components/cta-section";
import Footer from "@/components/footer";
import HomePopup from "@/components/home-popup";

export default function Home() {
  return (
    <div className="font-sans">
      <HomePopup />
      <TopBanner />
      <Navbar />
      <Hero />
      <SectorSolutions />
      <ProductFamily />
      <WhySydeco />
      <CTASection />
      <Footer />
    </div>
  );
}
