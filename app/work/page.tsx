import { defaultSocialImage } from "../lib/site";
import PortfolioPage from "../components/PortfolioPage";
import WorkIndex from "./WorkIndex";

export const metadata = {
  title: "Selected work",
  description: "Explore Nikhil Thakur’s web projects, from online stores and studio websites to Anviora, a digital battery passport platform.",
  alternates: { canonical: "/work" },
  openGraph: { title: "Selected work — Nikhil Thakur", url: "/work", images: [defaultSocialImage] },
};

export default function WorkPage() {
  return (
    <PortfolioPage className="work-page">
      <div className="page-intro">
        <h1>Two <em>storefronts.</em> One <em>studio.</em> My last <em>portfolio.</em> And a <em>passport</em> for a battery.</h1>
      </div>
      <WorkIndex />
    </PortfolioPage>
  );
}
