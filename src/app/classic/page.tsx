import { textureCss } from "@/content/pixels";
import { Nav } from "@/components/site/Nav";
import { Hero } from "@/components/site/Hero";
import { About } from "@/components/site/About";
import { Architecture } from "@/components/site/Architecture";
import { Work } from "@/components/site/Work";
import { Studio } from "@/components/site/Studio";
import { Contact } from "@/components/site/Contact";
import { Footer } from "@/components/site/Footer";
import { Reveal } from "@/components/site/Reveal";
import { DepthMeter } from "@/components/site/DepthMeter";

export const metadata = { title: "Kishore P M — Portfolio (classic view)" };

export default function Classic() {
  return (
    <>
      {/* every block texture, defined once as .tex-<name> */}
      <style dangerouslySetInnerHTML={{ __html: textureCss() }} />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-gold focus:px-4 focus:py-3 focus:text-bedrock">
        Skip to content
      </a>
      <Nav />
      <DepthMeter />
      <main id="main">
        <Hero />
        <About />
        <Architecture />
        <Work />
        <Studio />
        <Contact />
      </main>
      <Footer />
      <Reveal />
    </>
  );
}
