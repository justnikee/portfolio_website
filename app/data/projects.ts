import { anvioraPreviewUrl } from "../lib/site";

export const projects = [
  {
    id: "anviora", category: "Product", title: "Anviora", meta: "Digital battery passports · In development",
    link: "/work/anviora", label: "Case study", preview: anvioraPreviewUrl,
  },
  {
    id: "brineflip", category: "Product", title: "Brineflip Pickle Club", meta: "Astro · Three.js · Blender",
    image: "/brineflip/cover.webp", link: "https://brineflip-studio.vercel.app/", label: "Live site",
  },
  {
    id: "vyoma", category: "Studio", title: "Vyoma Studio", meta: "Astro · GSAP · Tailwind",
    image: "/vyoma-studio.png", link: "https://vyoma-studio-iota.vercel.app/", label: "Live site",
  },
  {
    id: "aevi", category: "Storefronts", title: "SS-Aevi", meta: "Next.js · Supabase · Prisma",
    image: "/Aevi.png", link: "https://ss-aevi.vercel.app/", label: "Live site",
  },
  {
    id: "kind", category: "Storefronts", title: "State of Kind", meta: "Next.js storefront",
    image: "/main_images/stateofkind.png", link: "https://github.com/justnikee/next.stateofkind", label: "Source code",
  },
  {
    id: "previous-portfolio", category: "Personal", title: "Previous Portfolio", meta: "Next.js · GSAP · Tailwind",
    image: "/previous-portfolio.webp", link: "https://nikhil-portfolio-preview.nikhil98161.workers.dev/", label: "Live site",
  },
] as const;

export type Project = typeof projects[number];
