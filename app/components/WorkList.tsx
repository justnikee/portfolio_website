import Link from "next/link";
import { projects } from "../data/projects";
import ProjectArt from "./ProjectArt";

export default function WorkList() {
  return (
    <ul className="work-strip">
      {projects.map(project => {
        const external = !project.link.startsWith("/");
        return (
          <li key={project.id}>
            <Link href={project.link} className="work-link" data-cursor="project" draggable={false}
              data-cursor-label={project.label === "Live site" ? "Visit site" : project.label}
              target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}
              aria-label={project.title + " — " + project.label + (external ? " (opens in a new tab)" : "")}>
              <div className="work-thumbnail"><ProjectArt project={project} /></div>
              <div className="work-caption">
                <h3>{project.title}</h3>
                <span>{project.label} ↗</span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
