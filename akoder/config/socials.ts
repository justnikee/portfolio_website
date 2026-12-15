import type { SocialLink } from "@/config/types";

export const socialSectionConfig = { title: "Socials" };
export const contactEmail = "contact@doitnikhil.in";
export const xUrl = "https://x.com/nxkeeyy";

export const socialsConfig: SocialLink[] = [
  {
    id: "github",
    platform: "GitHub",
    handle: "@justnikee",
    href: "https://github.com/justnikee",
    icon: "github",
    action: "external",
    order: 1,
  },
  {
    id: "x",
    platform: "X (Twitter)",
    handle: "@nxkeeyy",
    href: xUrl,
    icon: "x",
    action: "external",
    order: 2,
  },
  {
    id: "instagram",
    platform: "Instagram",
    handle: "@nikxxyyy_",
    href: "https://www.instagram.com/nikxxyyy_",
    icon: "instagram",
    action: "external",
    order: 3,
  },
  {
    id: "email",
    platform: "Email",
    handle: contactEmail,
    href: `mailto:${contactEmail}`,
    icon: "gmail",
    action: "mailto",
    tooltipDefault: "Send email",
    order: 4,
  },
];
