import type { Metadata } from "next";
import Link from "next/link";
import StoryProp, { StoryStage } from "../components/StoryProp";
import PortfolioPage from "../components/PortfolioPage";
import { author, defaultSocialImage, siteUrl } from "../lib/site";
import JsonLd from "../components/JsonLd";

export const metadata: Metadata = {
  title: "About",
  description: "Nikhil Thakur, a frontend developer in Chandigarh, on building storefronts, working at Cybergineer Solutions and developing Anviora.",
  alternates: { canonical: "/about" },
  openGraph: { title: "About Nikhil Thakur", url: "/about", images: [defaultSocialImage] },
};

const chapters = [
  {
    title: "The cart button", object: "key",
    copy: <>
      <p>I’ve spent three years turning designs into websites and online stores. A lot of what I learned about frontend development fits inside one button.</p>
      <p>Tap “Add to cart.” What changes while you wait? If you tap twice, how many items did you buy? What happens if the last one sold a second ago?</p>
      <p>Those are my favorite questions to work through.</p>
    </>,
    href: "/work", label: "See my work",
  },
  {
    title: "My day job", object: "cup",
    copy: <>
      <p>At Cybergineer Solutions, I work with a team to build interfaces for clients. We start with a design and a brief. Then we get to see what happens with real content on real screens.</p>
      <p>A product name wraps onto a third line. A menu that felt generous on a laptop suddenly takes up the whole phone. That’s where I spend a lot of my time, getting the details right across screen sizes.</p>
    </>,
    href: "/#Experience", label: "Experience",
  },
  {
    title: "A different kind of product", object: "battery",
    copy: <>
      <p>These days I’m also building Anviora on my own. It’s a digital battery passport platform for Indian manufacturers and exporters.</p>
      <p>I want a buyer to scan a QR code and see the details of a battery. To make that work, I have to figure out how to connect supplier records, specs and test reports to the right product.</p>
      <p>This time I’m building the backend too.</p>
    </>,
    href: "/work/anviora", label: "Explore Anviora",
  },
] as const;

export default function AboutPage() {
  return (
    <StoryStage>
      <PortfolioPage className="about-page">
        <JsonLd data={{ "@context": "https://schema.org", "@type": "ProfilePage", url: siteUrl + "/about", mainEntity: author }} />
        <div className="page-intro">
          <h1>I’m <em>Nikhil Thakur,</em> a frontend developer in <em>Chandigarh.</em> I went from building storefronts to giving <em>batteries a passport.</em></h1>
        </div>
        <div className="bio-cover">
          <span aria-hidden="true">NIKHIL</span>
          <StoryProp name="drive" floating />
        </div>
        {chapters.map(({ title, copy, object, href, label }, i) => (
          <section key={object} className="bio-chapter">
            <div className="bio-art">
              <StoryProp name={object} floating />
            </div>
            <div className="bio-text" data-reveal>
              <span className="page-index">0{i + 1} / 0{chapters.length}</span>
              <h2>{title}</h2>
              {copy}
              <Link href={href} className="closing-button">
                <span className="roll-label"><span>{label}</span><span aria-hidden="true">Let’s go →</span></span>
              </Link>
            </div>
          </section>
        ))}
      </PortfolioPage>
    </StoryStage>
  );
}
