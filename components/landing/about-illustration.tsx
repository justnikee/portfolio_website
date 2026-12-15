import { PixelIcon } from "@/components/shared/pixel-icon";
import type { AboutItem } from "@/config/types";
import styles from "./about-illustration.module.css";

export function AboutIllustration({ kind }: { kind: AboutItem["illustration"] }) {
  return (
    <span className={`${styles.illustration} mx-0.5 inline-block h-8 w-11 align-[-0.55em]`} data-kind={kind}>
      <PixelIcon symbol={`art-${kind}`} size="100%" />
    </span>
  );
}
