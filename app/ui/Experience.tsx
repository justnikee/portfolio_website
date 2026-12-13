"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import ScrollWords from "../components/ScrollWords";

export default function Experience() {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        // Keep completed rows drawn above the viewport when scrolling back.
        entry.target.toggleAttribute("data-pending",
          !entry.isIntersecting && entry.boundingClientRect.top > 0);
      }
    }, { rootMargin: "0px 0px -32px" });
    for (const row of Array.from(list.current!.children)) observer.observe(row);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="Experience" className="career" aria-label="Experience">
      <div className="career-intro">
        <ScrollWords lines={["How I went from", "building sites to", "building products."]} />
        <Link className="closing-button" href="/about">
          <span className="roll-label"><span>About me</span><span aria-hidden="true">Let’s go →</span></span>
        </Link>
      </div>
      <ul ref={list} className="career-list">
        <li>
          <span>Day job</span>
          <p>
            <span>At <strong>Cybergineer Solutions</strong></span>
            <span>as a <b>Frontend Developer</b></span>
          </p>
        </li>
        <li>
          <span>Projects</span>
          <p>
            <span>Built <strong>online stores</strong></span>
            <span>with <b>Next.js</b> and <b>Supabase</b></span>
          </p>
        </li>
        <li>
          <span>Solo build</span>
          <p>
            <span>Building <Link href="/work/anviora">Anviora</Link></span>
            <span>for <b>digital battery passports</b></span>
          </p>
        </li>
        <li>
          <span>Source code</span>
          <p><span>Explore <a href="https://github.com/justnikee" target="_blank" rel="noopener noreferrer">my GitHub</a></span></p>
        </li>
        <li>
          <span>Next step</span>
          <p><span>Maybe <Link href="/contact">your project?</Link></span></p>
        </li>
      </ul>
    </section>
  );
}
