import type { ExperienceItem } from "@/config/types";

export const experienceSectionConfig = { title: "Experience" };

export const experienceConfig: ExperienceItem[] = [
  {
    id: "cybergineer",
    role: "Frontend developer",
    company: "Cybergineer Solutions",
    period: "Present",
    icon: "briefcase",
    summary: "I build client websites with a team, adapting designs for everything from long product names to small phone screens.",
    order: 1,
  },
  {
    id: "anviora",
    role: "Solo developer",
    company: "Anviora",
    period: "In progress",
    icon: "battery",
    summary: "I’m building the frontend and backend for digital battery passports. A QR code connects each battery to its specs and test reports.",
    projects: ["anviora"],
    order: 2,
  },
  {
    id: "storefronts",
    role: "Storefront projects",
    company: "SS-Aevi and State of Kind",
    period: "2024–25",
    icon: "store",
    summary: "I built two storefronts with Next.js and used Supabase and Prisma for SS-Aevi.",
    projects: ["aevi", "kind"],
    order: 3,
  },
];
