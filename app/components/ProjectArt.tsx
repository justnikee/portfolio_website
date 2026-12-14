import Image from "next/image";
import type { Project } from "../data/projects";
import { PassportSheet } from "./PassportVisual";

function Battery() {
  return (
    <div className="cell">
      <span className="cell-cap">+</span>
      <span className="cell-brand">Anviora</span>
      <span className="cell-code">AV / 01</span>
    </div>
  );
}

function BrineflipHero() {
  return (
    <div className="brineflip-hero">
      <Image className="brineflip-title" src="/brineflip/title.webp" width={1158} height={768} unoptimized alt="" />
      <div className="brineflip-product">
        <div className="brineflip-burst" />
        <div className="brineflip-jar">
          <div className="brineflip-lid" />
        </div>
        <Image className="brineflip-slice" src="/brineflip/slice.webp" width={540} height={540} unoptimized alt="" />
      </div>
    </div>
  );
}

function PreviousHero() {
  return (
    <>
      <div className="previous-leaves" />
      <div className="previous-logo">Nikhil<span>.</span></div>
      <div className="previous-headline">
        <div><span>I build</span></div>
        <div><span>Things for</span></div>
        <div><span>The Web</span></div>
      </div>
      <div className="previous-intro">I’m Nikhil, a frontend developer building full-stack products.</div>
    </>
  );
}

/** Art direction is shared between the square covers and the wide reel shots. */
export default function ProjectArt({ project, reel = false }: { project: Project; reel?: boolean }) {
  const sizes = reel ? "(max-width: 767px) 85vw, 82vw" : "(max-width: 767px) 85vw, 48vw";
  // The landscape originals extend well beyond the sides of a portrait frame.
  const portraitWidth = project.id === "kind" ? "420vw" : "290vw";
  const coverSizes = reel
    ? `(max-aspect-ratio: 4/5) ${portraitWidth}, (max-aspect-ratio: 4/3) 210vw, 135vw`
    : "(max-width: 767px) 210vw, 84vw";
  return (
    <div className={"art art-" + project.id} aria-hidden="true">
      {project.id === "anviora" ? (
        <>
          <span className="cell-title">ANVIORA</span>
          <div className="cell-set"><Battery /><Battery /><Battery /></div>
          {reel && <div className="cell-ticket"><PassportSheet /></div>}
        </>
      ) : project.id === "brineflip" ? (
        reel ? <BrineflipHero /> : <Image src={project.image} alt="" fill sizes={sizes} draggable={false} />
      ) : project.id === "previous-portfolio" ? (
        reel ? <PreviousHero /> : <Image src={project.image} alt="" fill sizes={sizes} draggable={false} />
      ) : project.id === "vyoma" ? (
        <div className="studio-stack">
          {[0, 1, 2].map(n => (
            <div key={n} className="studio-window">
              <Image src={project.image} alt="" fill sizes={sizes} draggable={false} />
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="campaign-photo">
            <Image src={project.image} alt="" fill sizes={coverSizes} draggable={false} />
          </div>
          {project.id === "kind" && <span className="campaign-title">State of Kind</span>}
          {reel && <div className="campaign-print">
            <Image src={project.image} alt="" fill sizes={sizes} draggable={false} />
          </div>}
        </>
      )}
    </div>
  );
}
