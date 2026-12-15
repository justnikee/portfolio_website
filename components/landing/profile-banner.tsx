"use client";

import { useTheme } from "next-themes";
import { PixelSkyline } from "@/components/pixel-skyline";
import { profileBannerConfig, profileBannerLayout } from "@/config/profile-banner";
import styles from "./profile-banner.module.css";

export function ProfileBanner() {
  const { resolvedTheme } = useTheme();
  return (
    <div className="relative">
      <div
        className={styles.waveStage}
        role="img"
        aria-label={profileBannerConfig.label}
      >
        <PixelSkyline
          height="100%"
          orientation="inverted"
          theme={resolvedTheme === "dark" ? "dark" : "light"}
          layout={profileBannerLayout}
        />
      </div>
    </div>
  );
}
