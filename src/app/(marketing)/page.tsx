import { Cta } from "@/components/marketing/cta";
import { Features } from "@/components/marketing/features";
import { Hero } from "@/components/marketing/hero";
import { Testimonial } from "@/components/marketing/testimonial";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <Features />
      <Testimonial />
      <Cta />
    </>
  );
}

