import Navbar from "@/components/navbar";
import HomeHero from "@/components/home/hero";
import HomeStack from "@/components/home/stack";
import HomeSectors from "@/components/home/sectors";
import HomeFigures from "@/components/home/figures";
import HomeClose from "@/components/home/close";
import { Motion } from "@/components/home/motion";
import Footer from "@/components/footer";

export default function Home() {
  return (
    <div className="font-sans">
      <Navbar />
      <HomeHero />
      <HomeStack />
      <HomeSectors />
      <HomeFigures />
      <HomeClose />
      <Footer />
      <Motion />
    </div>
  );
}
