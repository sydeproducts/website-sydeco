import Footer from "@/components/footer";
import { DemoForm } from "@/components/demo/demo-form";
import { Motion } from "@/components/home/motion";
import { Screen } from "@/components/home/screen";
import Navbar from "@/components/navbar";

export default function DemoPage() {
  return (
    <div className="font-sans">
      <Navbar />
      <main>
        <Screen>
          <DemoForm />
        </Screen>
      </main>
      <Footer />
      <Motion />
    </div>
  );
}
