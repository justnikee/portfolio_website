import { showComponentGallery } from "@/config/site-client";
import type { SiteNavigationItem } from "@/config/types";

export const navigationConfig = {
  label: "Site navigation",
  menu: "Menu",
  close: "Close navigation",
  search: "Open command palette",
  backToTop: "Back to top",
  githubLabel: "View source on GitHub (opens in a new tab)",
};

export const navigationItems: SiteNavigationItem[] = [
  { id: "home", label: "Home", href: "/", icon: "home", order: 0 },
  { id: "experience", label: "Experience", href: "/#experience", icon: "briefcase", order: 1 },
  { id: "posts", label: "Posts", href: "/posts", icon: "notebook", order: 2 },
  ...(showComponentGallery ? [
    { id: "components", label: "Components", href: "/components", icon: "stack" as const, order: 3 },
  ] : []),
  { id: "about", label: "About", href: "/#about", icon: "testimonial", order: 4 },
  { id: "contact", label: "Contact", href: "/#socials", icon: "sparkles", order: 5 },
];
