import { defaultSocialImage } from "../lib/site";
import PortfolioPage from "../components/PortfolioPage";
import WorkIndex from "./WorkIndex";

export const metadata = {
  title: "Selected work",
  description: "Explore Nikhil Thakur’s web projects, from Brineflip Pickle Club’s interactive 3D jars to Anviora’s digital battery passports.",
  alternates: { canonical: "/work" },
  openGraph: { title: "Selected work — Nikhil Thakur", url: "/work", images: [defaultSocialImage] },
};

export default function WorkPage() {
  return (
    <PortfolioPage className="work-page">
      <div className="page-intro">
        <h1>Two <em>storefronts.</em> One <em>studio.</em> My last <em>portfolio.</em> A <em>pickle club.</em> And a <em>passport</em> for a battery.</h1>
      </div>
      <WorkIndex />
    </PortfolioPage>
  );
}
