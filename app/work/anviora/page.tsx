import type { Metadata } from "next";
import Link from "next/link";
import PortfolioPage from "@/app/components/PortfolioPage";
import PassportVisual from "@/app/components/PassportVisual";
import { anvioraPreviewUrl, defaultSocialImage } from "@/app/lib/site";
import PassportStory from "./PassportStory";

export const metadata: Metadata = {
  title: "Anviora — Battery DPP Case Study",
  description: "An in-progress look at Anviora, a battery digital product passport platform Nikhil Thakur is building solo for Indian manufacturers and exporters.",
  alternates: { canonical: "/work/anviora" },
  openGraph: { title: "Anviora — Battery DPP Case Study", description: "An independent battery digital product passport platform, built by Nikhil Thakur. Case study in progress.", url: "/work/anviora", type: "website", images: [defaultSocialImage] },
};

export default function AnvioraCaseStudy() {
  return (
    <PortfolioPage className="case-study">
      <div className="portfolio-container">
        <div className="page-intro">
          <Link href="/work" className="text-link">← All work</Link>
          <span className="page-index">In development</span>
          <h1 className="case-title">Anviora<em>.</em></h1>
        </div>
        <div className="case-lede" data-reveal>
          <h2>Digital battery passports</h2>
          <div className="space-y-5">
            <p className="body-text">A digital battery passport platform I&apos;m building solo for Indian manufacturers and exporters preparing to sell into Europe.</p>
            <a href={anvioraPreviewUrl} target="_blank" rel="noopener noreferrer" className="button-link">
              Preview Anviora <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
        <dl className="case-facts"><div><dt>Role</dt><dd>Solo developer</dd></div><div><dt>Audience</dt><dd>Indian manufacturers & exporters</dd></div><div><dt>Focus</dt><dd>Battery digital product passports</dd></div><div><dt>Status</dt><dd>In development · Working name</dd></div></dl>
        <figure className="case-figure"><PassportVisual /><figcaption>Concept illustration of the battery and its digital passport.</figcaption></figure>

        <nav aria-label="Case study sections" className="case-nav"><a href="#overview">Overview</a><a href="#direction">Passport workflow</a><a href="#ownership">My role</a><a href="#next">What&apos;s next</a></nav>

        <section id="overview" className="case-section" data-reveal>
          <h2>Overview</h2>
          <div className="case-prose">
            <p>Preparing battery information for an export buyer can mean piecing together product specifications, supplier certificates, and test reports from several sources.</p>
            <p>I&apos;m designing Anviora to map those records to passport fields, surface missing information before publication, and give buyers a QR link to the battery details they need.</p>
            <p>The product is in development, and I&apos;m exploring it as a standalone business.</p>
          </div>
        </section>

        <section id="direction" className="case-direction" aria-labelledby="passport-workflow-title">
          <div className="section-intro" data-reveal>
            <h2 id="passport-workflow-title" className="section-heading">Passport workflow</h2>
            <p className="body-text">A concept walkthrough of how Anviora could turn battery records into a shareable passport.</p>
          </div>
          <PassportStory />
        </section>

        <section id="ownership" className="case-section" data-reveal>
          <h2>My role</h2>
          <div className="case-prose">
            <p>I&apos;m building Anviora solo, from designing the interface to working out how supplier records and test reports fit into a battery passport.</p>
            <p>My background is in frontend development for clients. Anviora is where I&apos;m taking on the backend and making the product decisions myself.</p>
          </div>
        </section>

        <section id="next" className="case-section" data-reveal>
          <h2>What&apos;s next</h2>
          <div className="case-prose">
            <p>My next step is to build the workflow from uploading records to publishing a passport. If you work in battery manufacturing or exports, I&apos;d like to hear how you handle those records today.</p>
            <a href="mailto:contact@doitnikhil.in?subject=Let%27s%20talk%20about%20Anviora" className="button-link">Talk about Anviora <span aria-hidden="true">↗</span></a>
          </div>
        </section>
        <div className="case-end"><Link href="/work" className="text-link">← More selected work</Link><Link href="/contact" className="text-link">Get in touch ↗</Link></div>
      </div>
    </PortfolioPage>
  );
}
