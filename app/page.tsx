import Hero from "./ui/Hero";
import Skills from "./ui/Skills";
import About from "./ui/About";
import Experience from "./ui/Experience";
import Work from "./ui/Work";
import Showreel from "./components/Showreel";
import Heisenberg from "./components/Heisenberg";
import JsonLd from "./components/JsonLd";
import { author, siteUrl } from "./lib/site";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <main id="main-content">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ProfilePage", "@id": `${siteUrl}/#profile`, url: siteUrl, mainEntity: author }} />
      <Hero />
      <Showreel />
      <About />
      <Skills />
      <Work />
      <Experience />
      <Heisenberg />
    </main>
  );
}
