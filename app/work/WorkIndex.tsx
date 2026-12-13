"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import ProjectArt from "../components/ProjectArt";
import { projects } from "../data/projects";

const all = "All work";
const categories = [all, ...new Set(projects.map(project => project.category))].map(name => ({
  name,
  items: projects.filter(project => name === all || project.category === name),
}));

export default function WorkIndex() {
  const [category, setCategory] = useState(categories[0]);
  const list = useRef<HTMLUListElement>(null);
  const visible = category.items;

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.target.classList.toggle("in-view", entry.isIntersecting));
    }, { rootMargin: "60px" });
    for (const row of list.current!.children) observer.observe(row);
    return () => observer.disconnect();
  }, [category]);

  return (
    <>
      <div className="project-filters" role="group" aria-label="Filter projects">
        {categories.map(filter => (
          <button key={filter.name} aria-label={filter.name + " (" + filter.items.length + ")"}
            type="button" aria-pressed={category === filter} onClick={() => setCategory(filter)}>
            {filter.name}<sup>{filter.items.length}</sup>
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">{visible.length} {visible.length === 1 ? "project" : "projects"} in {category.name}</p>
      <ul className="work-index" key={category.name} ref={list}>
        {visible.map(project => {
          const external = !project.link.startsWith("/");
          return (
            <li key={project.id}>
              <Link href={project.link} className="index-link"
                target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}
                aria-label={project.title + " — " + project.label + (external ? " (opens in a new tab)" : "")}>
                <div className="work-thumbnail" data-cursor="project" data-cursor-label={project.label}><ProjectArt project={project} /></div>
                <div className="index-details">
                  <span className="page-index">{String(projects.indexOf(project) + 1).padStart(2, "0")} / {project.category}</span>
                  <h2>{project.title}</h2>
                  <p>{project.meta}</p>
                  <span className="closing-button">
                    <span className="roll-label"><span>{project.label} {external ? "↗" : "→"}</span><span aria-hidden="true">Let’s go {external ? "↗" : "→"}</span></span>
                  </span>
                </div>
              </Link>
              {"preview" in project && <a className="index-preview" href={project.preview} target="_blank" rel="noopener noreferrer">Preview Anviora ↗</a>}
            </li>
          );
        })}
      </ul>
    </>
  );
}
