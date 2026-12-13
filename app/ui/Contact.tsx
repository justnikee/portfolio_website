"use client";

import { useRef, useState, type FormEvent } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { contactEmail, profiles } from "../data/footerlinks";
import CopyEmail from "../components/CopyEmail";
import LocalTime from "../components/LocalTime";
import NowPlaying from "../components/NowPlaying";

gsap.registerPlugin(ScrollTrigger);

export default function Contact() {
  const root = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState(false);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const page = root.current!;
      gsap.from(page.querySelector("h1"), { opacity: 0, y: 48, duration: 0.8, ease: "power3.out" });
      page.querySelectorAll(".contact-column").forEach(column => {
        gsap.from(column.querySelectorAll("h2, .contact-row, label, .draft-actions, .contact-local"), {
          opacity: 0, y: 24, duration: 0.65, stagger: 0.065, ease: "power3.out",
          scrollTrigger: { trigger: column, start: "top 94%", once: true },
        });
      });
    });
    return () => media.revert();
  }, { scope: root });

  function compose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name")).trim();
    const email = String(fields.get("email")).trim();
    const message = String(fields.get("message")).trim();
    const subject = encodeURIComponent("Portfolio enquiry from " + name);
    const body = encodeURIComponent(message + "\r\n\r\n" + name + "\r\n" + email);
    setDraft(true);
    window.location.href = "mailto:" + contactEmail + "?subject=" + subject + "&body=" + body;
  }

  return (
    <div className="contact-page" ref={root}>
      <div className="contact-intro">
        <h1>Have a brief, a <em>rough idea,</em> or just a question? <em>Let’s talk.</em></h1>
      </div>
      <div id="message" className="contact-grid">
        <section className="contact-column">
          <h2>Find me here</h2>
          <div className="contact-details">
            <div className="contact-row">
              <span>Email</span>
              <a href={"mailto:" + contactEmail}>{contactEmail}</a>
              <CopyEmail />
            </div>
            {profiles.map(profile => (
              <div className="contact-row" key={profile.link}>
                <span>{profile.title}</span>
                <a href={profile.link} target="_blank" rel="noopener noreferrer">
                  {profile.link.replace(/^https:\/\/(www\.)?/, "")}
                </a>
              </div>
            ))}
            <div className="contact-local">
              <p>Chandigarh · <LocalTime /></p>
              <NowPlaying />
            </div>
          </div>
        </section>
        <section className="contact-column" id="write">
          <h2>Send a message</h2>
          <form onSubmit={compose} onChange={() => setDraft(false)}>
            <label>Name<input name="name" placeholder="Your name" autoComplete="name" required maxLength={100} pattern=".*\S.*" /></label>
            <label>Email<input name="email" type="email" placeholder="your@email.com" autoComplete="email" required maxLength={254} /></label>
            <label>Message<textarea name="message" rows={5} placeholder="What’s on your mind?" required maxLength={1500}
              onChange={({ currentTarget }) => currentTarget.setCustomValidity(currentTarget.value.trim() ? "" : "Please enter a message.")}
              data-lenis-prevent /></label>
            <div className="draft-actions">
              <button className="closing-button" type="submit">
                <span className="roll-label"><span>Open email →</span><span aria-hidden="true">Let’s go →</span></span>
              </button>
              <p role="status">{draft ? <>No draft? Email <a href={"mailto:" + contactEmail}>{contactEmail}</a> directly.</> : "Review and send in your email app."}</p>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
