"use client";

import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import { contactEmail } from "@/config/socials";
import { useCopy } from "@/lib/use-copy";
import { TrazoColophon } from "@/components/landing/trazo-colophon";
import { SiteSticker } from "@/components/shared/site-sticker";
import { footerClientConfig as footerConfig } from "@/config/site-client";
import styles from "./footer-scene.module.css";

const FooterRooftop = dynamic(
  () =>
    import("@/components/landing/footer-rooftop").then((mod) => mod.FooterRooftop),
  { ssr: false },
);

const QUOTE_WORDS = (() => {
  const seen = new Map<string, number>();
  return footerConfig.quote.split(" ").map((word, delayStep) => {
    const count = (seen.get(word) ?? 0) + 1;
    seen.set(word, count);
    return {
      id: `${word}-${count}`,
      word,
      delayMs: delayStep * 75,
    };
  });
})();

export function FooterScene({ children }: { children: ReactNode }) {
  const { copy, status } = useCopy();
  const stackRef = useRef<HTMLDivElement>(null);
  const rooftopStageRef = useRef<HTMLDivElement>(null);
  const [stackVisible, setStackVisible] = useState(false);
  const [rooftopVisible, setRooftopVisible] = useState(false);
  const [rooftopMounted, setRooftopMounted] = useState(false);

  useEffect(() => {
    const stackNode = stackRef.current;
    const rooftopNode = rooftopStageRef.current;
    if (typeof IntersectionObserver === "undefined") {
      const id = window.requestAnimationFrame(() => {
        setStackVisible(true);
        setRooftopVisible(true);
        setRooftopMounted(true);
      });
      return () => window.cancelAnimationFrame(id);
    }

    const observers: IntersectionObserver[] = [];

    if (stackNode) {
      const stackObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setStackVisible(true);
            stackObserver.disconnect();
          }
        },
        { rootMargin: "0px 0px -120px 0px", threshold: 0.5 },
      );
      stackObserver.observe(stackNode);
      observers.push(stackObserver);
    }

    if (rooftopNode) {
      const mountObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setRooftopMounted(true);
            mountObserver.disconnect();
          }
        },
        { rootMargin: "400px 0px" },
      );
      mountObserver.observe(rooftopNode);
      observers.push(mountObserver);

      const revealObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setRooftopVisible(true);
            revealObserver.disconnect();
          }
        },
        { rootMargin: "0px 0px -80px 0px", threshold: 0.1 },
      );
      revealObserver.observe(rooftopNode);
      observers.push(revealObserver);
    }

    return () => {
      for (const observer of observers) observer.disconnect();
    };
  }, []);

  return (
    <footer
      data-footer-reveal=""
      className="relative w-full overflow-hidden bg-background"
    >
      <noscript>
        <style>{`[data-footer-reveal] [data-reveal] { opacity: 1 !important; transform: none !important; filter: none !important; }`}</style>
      </noscript>
      <div
        ref={stackRef}
        data-visible={stackVisible ? "true" : undefined}
        className={`${styles.stack} relative z-10 mx-auto flex max-w-[var(--frame-max-w)] flex-col items-center px-6 pt-14 sm:pt-20`}
      >
        <figure className="max-w-sm text-center">
          <blockquote className="text-balance font-serif text-2xl italic leading-snug text-foreground">
            <p>
              {QUOTE_WORDS.map((item) => (
                <Fragment key={item.id}>
                  {item.delayMs > 0 && " "}
                  <span
                    data-reveal=""
                    className={`${styles.word} inline-block`}
                    style={{ "--word-delay": `${item.delayMs}ms` } as CSSProperties}
                  >
                    {item.word}
                  </span>
                </Fragment>
              ))}
            </p>
          </blockquote>
          <figcaption
            data-reveal=""
            className={`${styles.item} mt-4 font-mono text-[10px] tracking-[0.12em] text-muted-foreground`}
            style={{ "--item-delay": "0ms" } as CSSProperties}
          >
            {footerConfig.attribution}
          </figcaption>
        </figure>

        <div
          data-reveal=""
          className={`${styles.item} mt-7 w-full max-w-[19rem]`}
          style={{ "--item-delay": "160ms" } as CSSProperties}
        >
          <div className="flex items-center gap-2.5">
            <SiteSticker name="crt-monitor" size={28} />
            <a className="flex-1 text-xs font-medium hover:underline" href={`mailto:${contactEmail}`}>
              {contactEmail}
            </a>
            <button
              type="button"
              className="micro-transition h-6 rounded-md px-1.5 font-mono text-[10px] text-muted-foreground hover:bg-muted hover:text-foreground"
              onClick={() => copy(contactEmail)}
              aria-live="polite"
            >
              {status === "copied" ? "Copied" : status === "error" ? "Try again" : "Copy email"}
            </button>
          </div>
        </div>

        <div
          data-reveal=""
          className={`${styles.item} mt-5 flex flex-col items-center gap-1 sm:flex-row sm:gap-6`}
          style={{ "--item-delay": "320ms" } as CSSProperties}
        >
          <p className="text-center font-mono text-[11px] leading-relaxed tracking-[0.06em] text-muted-foreground">
            {footerConfig.credit}
            <SiteSticker
              name="coffee"
              size="1.6em"
              className="ml-1.5 align-middle"
              aria-hidden="true"
            />
          </p>
        </div>

        <div
          data-reveal=""
          className={`${styles.item} mt-4`}
          style={{ "--item-delay": "480ms" } as CSSProperties}
        >
          <TrazoColophon />
        </div>
      </div>

      <div
        ref={rooftopStageRef}
        data-reveal=""
        data-visible={rooftopVisible ? "true" : undefined}
        className={`${styles.rooftopStage} relative mt-2 h-48 select-none overflow-hidden sm:h-52`}
      >
        {rooftopMounted ? <FooterRooftop /> : null}
        <div className="pointer-events-none absolute inset-x-4 top-6 z-10 flex -translate-y-1/2 justify-center sm:top-1/2 [&>*]:pointer-events-auto">
          {children}
        </div>
      </div>
    </footer>
  );
}
