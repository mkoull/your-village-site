import Container from "@/components/ui/Container";
import VillageMap from "./VillageMap";
import HeroActions from "./HeroActions";

export default function Hero() {
  return (
    <section className="village-home-hero grain relative overflow-hidden pt-28 pb-7 md:pt-36 md:pb-8">
      <Container className="relative z-10">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1fr] lg:gap-12">
          <div>
            <p className="hero-reveal hero-reveal-1 text-eyebrow uppercase tracking-[0.2em] font-semibold text-text-sage mb-6 flex items-center gap-3">
              <span className="w-5 h-px bg-sage" aria-hidden="true" />
              For mums & families in Melbourne
            </p>
            <h1 className="hero-reveal hero-reveal-2 font-heading family-heading leading-[1.02] tracking-[-0.045em] mb-6">
              It takes a village.
              <br />
              <span className="text-text-sage italic">
                Let&apos;s find yours.
              </span>
            </h1>
            <p className="hero-reveal hero-reveal-3 text-base md:text-lg text-text-body max-w-md mb-8 leading-relaxed">
              From dinner tonight to a regular pair of hands. Find local
              services or ask someone you know for help.
            </p>
            <HeroActions />
          </div>
          <div className="hero-reveal hero-reveal-3 min-w-0">
            <VillageMap />
          </div>
        </div>
      </Container>
    </section>
  );
}
