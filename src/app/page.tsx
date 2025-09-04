import Navbar from "@/components/navbar";
import Hero from "@/components/hero";
import Team from "@/components/team";
import Services from "@/components/services";

export default function Home() {
  return (
    <div className="font-sans">
      <Navbar />
      <Hero />
      <Team />
      <Services />
    </div>
  );
}
