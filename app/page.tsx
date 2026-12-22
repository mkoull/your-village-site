import ServicesPreview from "@/components/home/ServicesPreview";
import CoverageSection from "@/components/home/CoverageSection";
import FaqSection from "@/components/home/FaqSection";
import WaitlistCapture from "@/components/home/WaitlistCapture";

export default function HomePage() {
  return (
    <>
      <ServicesPreview />
      <CoverageSection />
      <FaqSection />
      <WaitlistCapture />
    </>
  );
}
