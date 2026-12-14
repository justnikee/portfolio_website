"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import BlogHeader from "../components/BlogHeader";
import { StopMusic } from "../components/ThemeMusic";

type NavItem = { label: string; href: string; id?: string };
const navItems: NavItem[] = [
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Experience", href: "/#Experience", id: "Experience" },
  { label: "Posts", href: "/posts" },
];
const contactItem: NavItem = { label: "Contact", href: "/contact" };

const homeItem = { label: "Home", href: "/", id: "home-hero" };
const primary = [homeItem, navItems[0], navItems[1], contactItem];
const icons = [
  "M3 10L12 3 21 10V21H3Z",
  "M5 5H19V19H5ZM9 2V5M15 2V5M9 19V22M15 19V22M2 9H5M2 15H5M19 9H22M19 15H22",
  "M20 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M6 22H18",
  "M21 11a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12q4 6 8 0",
];

function Wordmark({ animated, onClick }: { animated: boolean; onClick: (event: MouseEvent<HTMLAnchorElement>) => void }) {
  const mark = useRef<HTMLSpanElement>(null);
  function replay() {
    for (const reel of mark.current?.getAnimations({ subtree: true }) ?? []) {
      reel.currentTime = 0;
    }
  }
  return (
    <Link href="/" aria-label="Nikhil — home" className="wordmark-link" onClick={onClick}
      onPointerEnter={replay} onFocus={event => { if (event.currentTarget.matches(":focus-visible")) replay(); }}>
      {animated ? (
        <span ref={mark} className="nikhil-mark" aria-hidden="true">
          {Array.from("NIKHIL", (letter, i) => (
            <span key={i} className="mark-reel" style={{ animationDelay: `${i * 55}ms` }}>
              <span>{letter}</span>
              <span className="mark-code">{"()=>{}"[i]}</span>
              <span className="mark-code">{"101101"[i]}</span>
              <span>{letter}</span>
            </span>
          ))}
        </span>
      ) : <span className="site-wordmark" aria-hidden="true">Nikhil<span>.</span></span>}
    </Link>
  );
}

export default function Header() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  if (pathname?.startsWith("/posts")) return <BlogHeader />;
  return <PortfolioHeader key={pathname} pathname={pathname} />;
}

function PortfolioHeader({ pathname }: { pathname: string | null }) {
  const home = pathname === "/";
  const contact = pathname === "/contact";
  const animated = home || contact || pathname === "/about" || pathname === "/work" || pathname === "/work/anviora";
  const [light, setLight] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [overHero, setOverHero] = useState(animated);
  const overShowcase = animated && (!home || !overHero);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string>();
  const header = useRef<HTMLElement>(null);
  const lastScrollY = useRef(0);
  const menu = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const phone = window.matchMedia("(max-width: 767px)");
    const hero = home ? document.getElementById("home-hero") : document.querySelector(".contact-intro, .page-intro");
    const closing = animated ? document.querySelector(".closing") : null;
    let heroEnd = 0, footerStart = Infinity;
    let isScrolled = false, isHidden = false, isOverHero = animated;
    const updateSurface = () => {
      const y = window.scrollY;
      const atFooter = y >= footerStart;
      if (isScrolled !== (y > 12)) {
        isScrolled = y > 12;
        setScrolled(isScrolled);
      }
      if (isOverHero !== (y < heroEnd)) {
        isOverHero = y < heroEnd;
        setOverHero(isOverHero);
      }
      // A short dead zone prevents trackpad inertia from flickering the header.
      let nextHidden = isHidden;
      if (atFooter || y <= 160 || (animated && phone.matches)) {
        nextHidden = atFooter;
        lastScrollY.current = y;
      } else if (Math.abs(y - lastScrollY.current) >= 6) {
        nextHidden = y > lastScrollY.current;
        lastScrollY.current = y;
      }
      if (nextHidden !== isHidden) {
        isHidden = nextHidden;
        setHidden(isHidden);
      }
    };
    // The header changes padding at the hero boundary. Use the stable controls
    // height so that the change cannot move its own scroll threshold.
    const controls = header.current!.querySelector(".site-header__actions")!;
    const measure = () => {
      const boundary = controls.clientHeight + (phone.matches ? 16 : 28);
      const y = window.scrollY;
      if (hero) heroEnd = hero.getBoundingClientRect().bottom + y - boundary;
      if (closing) footerStart = closing.getBoundingClientRect().top + y - boundary;
      updateSurface();
    };
    lastScrollY.current = window.scrollY;
    measure();
    const observer = new ResizeObserver(measure);
    for (const element of [controls, hero, closing, document.body]) {
      if (element) observer.observe(element);
    }
    window.addEventListener("scroll", updateSurface, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateSurface);
    };
  }, [animated, home, pathname]);

  const openMenu = () => {
    if (!menu.current || menu.current.open) return;
    setActiveHref(pathname === "/work/anviora" ? "/work" : pathname ?? undefined);
    menu.current.showModal();
    setMenuOpen(true);
    closeButton.current?.focus();
  };

  const closeMenu = () => {
    const dialog = menu.current;
    if (!dialog?.open) return;
    if (!animated || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.close();
      return;
    }
    const slide = dialog.animate([{ transform: getComputedStyle(dialog).transform }, { transform: "translateY(-100%)" }],
      { duration: 460, easing: "cubic-bezier(.76,0,.24,1)" });
    slide.onfinish = () => dialog.close();
  };

  const handleNav = (event: MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    menu.current?.close();
    if (!item.id || pathname !== "/") return;
    const element = document.getElementById(item.id);
    if (!element) return;
    event.preventDefault();
    window.history.replaceState(null, "", item.href);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <header ref={header} data-theme={animated ? light ? "light" : "dark" : undefined} data-showcase={overShowcase || undefined} className={`site-header ${animated ? "home-header" : ""} ${scrolled ? "is-scrolled" : ""} ${overHero ? "is-over-hero" : ""} ${hidden && !menuOpen ? "is-hidden" : ""}`}>
      <div className="site-header__bar portfolio-container">
        <Wordmark animated={animated} onClick={event => handleNav(event, homeItem)} />
        <div className="site-header__actions">
          <StopMusic />
          <Link href={contact ? "#message" : contactItem.href} onClick={event => handleNav(event, contactItem)} className="site-header__contact">
            {animated ? <span className="roll-label"><span>Let’s talk</span><span aria-hidden="true">Say hello ↗</span></span> : <>Let&apos;s talk <span aria-hidden="true">↗</span></>}
          </Link>
          {home && <button type="button" className="site-menu__toggle theme-toggle" aria-label="Light theme"
            aria-pressed={light} onClick={() => setLight(!light)}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
              {light ? <circle cx="12" cy="12" r="10" /> : <path d="M10 2A10 10 0 1 1 2 14 8.4 8.4 0 0 0 10 2Z" />}
            </svg>
            <span aria-hidden="true">{light ? "Lights off" : "Lights on"}</span>
          </button>}
          <button type="button" onClick={openMenu} aria-label="Open menu" aria-haspopup="dialog" aria-expanded={menuOpen} aria-controls="portfolio-menu" className="site-menu__toggle">
            <span className="site-menu__icon" aria-hidden="true" />
          </button>
        </div>
      </div>
      <dialog ref={menu} id="portfolio-menu" className="site-menu" aria-label="Menu" onCancel={event => { event.preventDefault(); closeMenu(); }} onClose={() => setMenuOpen(false)} data-lenis-prevent>
        <div className="site-menu__inner portfolio-container">
          <div className="site-header__bar">
            <Wordmark animated={animated} onClick={event => handleNav(event, homeItem)} />
            <button ref={closeButton} type="button" onClick={closeMenu} aria-label="Close menu" className="site-menu__toggle">
              <span className="site-menu__icon site-menu__icon--close" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Main navigation" className="site-menu__links">
            {(animated ? primary : [...navItems, contactItem]).map((item, index) => (
              <Link key={item.href} href={contact && item === contactItem ? "#message" : item.href} onClick={event => handleNav(event, item)} className="site-menu__row" aria-current={activeHref === item.href ? "location" : undefined}>
                <span className="menu-label">{item.label}</span>
                {animated ? <>
                  <span className="menu-fill" aria-hidden="true"><span>{item.label}</span></span>
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d={icons[index]} />
                  </svg>
                </> : <span className="site-menu__arrow" aria-hidden="true">{item.id ? "↘" : "↗"}</span>}
              </Link>
            ))}
            {animated && <div className="menu-secondary">
              {navItems.slice(2).map(item => (
                <Link key={item.href} href={item.href} onClick={event => handleNav(event, item)}>{item.label} {item.id ? "↓" : "↗"}</Link>
              ))}
            </div>}
          </nav>
        </div>
      </dialog>
    </header>
  );
}
