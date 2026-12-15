export const profileBannerConfig = {
  label: "Upside-down pixel skyline of a futuristic Sector 17 with a passing metro and a striped sunset",
  profileLabel: "Animate my profile sticker",
  profileSoundSrc: "/profile-pop.mp3",
};

// The portfolio header uses a two CSS pixel grid. Keep the sun between
// the navigation and actions, with still facades directly behind them.
export function profileBannerLayout(width: number, height: number) {
  const tabs = width >= 383;
  const compact = height < 80;
  const band = compact ? { y: 8, height: 17 } : { y: 10, height: 18 };
  return {
    sunPosition: tabs ? 0.665 : compact ? 0.4 : 0.48,
    quietAreas: [
      { x: 0, width: tabs ? 216 : 36, ...band },
      { x: width - 80, width: 80, ...band },
    ],
  };
}
