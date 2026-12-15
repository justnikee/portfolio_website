import type {
  FooterConfig,
  PersonalInfo,
  PortfolioConfig,
  TrazoColophonConfig,
} from "@/config/types";

// Keep the inherited catalog out of the portfolio until the original registry is ready.
export const showComponentGallery = false;

export const siteUrl = "https://www.doitnikhil.in";

export const personalClientConfig: PersonalInfo = {
  fullName: "Nikhil Thakur",
  firstName: "Nikhil",
  avatar: {
    src: "/images/profile-mascot-sticker.webp",
    alt: "Paper-cut sticker of Nikhil's spiky-haired avatar",
    fallback: "NT",
  },
  location: {
    label: "Chandigarh, India",
    timeZone: "Asia/Kolkata",
  },
  githubUsername: "justnikee",
};

export const bannerClientConfig: PortfolioConfig["banner"] = {
  imageSrc: "/images/profile-banner-cutout.webp",
  imageAlt: "Paper cutouts of a keyboard, notebook, paper plane, and coffee cup",
  openSourceUrl: "https://github.com/justnikee/portfolio_website",
  openSourceTooltip: "View my portfolio on GitHub",
  themeToggleLabel: "Toggle theme",
  themeShortcut: "D",
  themeTooltip: "Toggle theme",
  switchAudioSrc: "/switch.mp3",
};

export const footerClientConfig: FooterConfig = {
  quote: "The soul becomes dyed with the color of its thoughts.",
  attribution: "Marcus Aurelius",
  credit: "Made with <3 and lots of coffee.",
  artwork: {
    src: "/images/footer-garden-strip.webp",
    width: 1264,
    height: 600,
  },
};

export const trazoColophonConfig: TrazoColophonConfig = {
  label: "Explore the Trazo sticker library",
  ctaLabel: "Explore Trazo",
  href: "https://trazo.akoder.xyz/library?utm_source=doitnikhil.in&utm_medium=referral&utm_campaign=portfolio_stickers&utm_content=site_colophon",
};
