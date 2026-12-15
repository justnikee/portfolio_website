import type { SkillCategoryConfig, SkillItem } from "@/config/types";

export const skillsSectionConfig = {
  title: "Stack",
  categories: [
    { id: "language", label: "Language" },
    { id: "frontend", label: "Frontend" },
    { id: "backend", label: "Backend" },
    { id: "workflow-ai", label: "Motion & 3D" },
  ] as SkillCategoryConfig[],
};

export const skillsConfig: SkillItem[] = [
  // Language
  {
    id: "typescript",
    name: "TypeScript",
    icon: "typescript",
    category: "language",
    order: 1,
    enabled: true,
  },
  {
    id: "javascript",
    name: "JavaScript",
    icon: "javascript",
    category: "language",
    order: 2,
    enabled: true,
  },

  // Frontend
  {
    id: "nextjs",
    name: "Next.js",
    icon: "nextjs",
    category: "frontend",
    order: 3,
    enabled: true,
  },
  {
    id: "react",
    name: "React",
    icon: "react",
    category: "frontend",
    order: 4,
    enabled: true,
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    icon: "tailwind",
    category: "frontend",
    order: 5,
    enabled: true,
  },
  {
    id: "astro",
    name: "Astro",
    icon: "astro",
    category: "frontend",
    order: 6,
  },
  {
    id: "supabase",
    name: "Supabase",
    icon: "supabase",
    category: "backend",
    order: 7,
  },
  {
    id: "prisma",
    name: "Prisma",
    icon: "prisma",
    category: "backend",
    order: 8,
  },
  {
    id: "gsap",
    name: "GSAP",
    icon: "gsap",
    category: "workflow-ai",
    order: 9,
  },
  {
    id: "three",
    name: "Three.js",
    icon: "three",
    category: "workflow-ai",
    order: 10,
  },
  {
    id: "blender",
    name: "Blender",
    icon: "blender",
    category: "workflow-ai",
    order: 11,
  },
];
