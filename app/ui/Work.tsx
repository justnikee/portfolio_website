import Link from "next/link";
import WorkList from "../components/WorkList";
import PassportVisual from "../components/PassportVisual";
import { anvioraPreviewUrl } from "../lib/site";

export default function Work() {
  return (
    <section id="Work" className="portfolio-section">
      <div className="portfolio-container">
        <div className="section-intro">
          <div>
            <span className="eyebrow">Selected work</span>
            <h2 className="section-heading mt-5">From interfaces<br />to entire products.</h2>
          </div>
          <p className="body-text">Independent builds, experiments, and the product I&apos;m taking further.</p>
        </div>

        <article className="featured-project">
          <Link href="/work/anviora" className="featured-project__visual" aria-label="Explore the Anviora case study" data-cursor-label="Case study">
            <PassportVisual />
          </Link>
          <div className="featured-project__copy">
            <div>
              <span className="status-pill"><span />In development</span>
            </div>
            <h3 className="project-heading">Anviora<span className="accent-text">.</span></h3>
            <p className="project-subtitle">Digital battery passports</p>
            <p className="body-text">I&apos;m building Anviora to help Indian battery manufacturers and exporters turn battery specs, supplier records, and test reports into QR-linked digital product passports.</p>
            <dl className="project-facts">
              <div><dt>My role</dt><dd>Solo developer</dd></div>
            </dl>
            <div className="featured-project__actions">
              <Link href="/work/anviora" className="button-link">Read the case study <span aria-hidden="true">↗</span></Link>
              <a href={anvioraPreviewUrl} target="_blank" rel="noopener noreferrer" className="text-link">
                Preview Anviora <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </article>

        <h3 className="mt-16 border-b border-[--line] pb-5 text-lg font-medium">More projects</h3>
        <WorkList />
      </div>
    </section>
  );
}
