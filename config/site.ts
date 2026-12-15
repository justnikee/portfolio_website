import {
  bannerClientConfig,
  footerClientConfig,
  personalClientConfig,
  showComponentGallery,
  siteUrl,
  trazoColophonConfig as trazoColophon,
} from "@/config/site-client";
import { socialsConfig } from "@/config/socials";
import type {
  AboutGreetings,
  AboutItem,
  FooterConfig,
  PortfolioConfig,
  TrazoColophonConfig,
} from "@/config/types";
export const aboutGreetings: AboutGreetings = {
  morning: "Good morning!",
  afternoon: "Good afternoon!",
  evening: "Good evening!",
  night: "Up late too?",
};

export const aboutItems: AboutItem[] = [
  {
    id: "build",
    lead: "I’m Nikhil, a frontend developer",
    illustration: "browser",
    body: "in Chandigarh. I work at Cybergineer Solutions, turning client designs into interfaces that work across screen sizes.",
  },
  {
    id: "storefronts",
    lead: "Three years of building websites and stores",
    illustration: "notebook",
    body: "taught me how much can happen behind one button. If someone taps Add to cart twice while a request is pending, how many items should they get?",
  },
  {
    id: "anviora",
    lead: "Now I’m building Anviora",
    illustration: "plane",
    body: "on my own. I’m working out how a buyer can scan a battery’s QR code and find the right specs, supplier records and test reports.",
  },
];

export const footerConfig: FooterConfig = footerClientConfig;

export const trazoColophonConfig: TrazoColophonConfig = trazoColophon;

export const siteConfig: PortfolioConfig = {
  meta: {
    url: siteUrl,
    title: "Nikhil Thakur | Frontend Developer in Chandigarh",
    titleTemplate: "%s | Nikhil Thakur",
    shortTitle: personalClientConfig.fullName,
    description:
      "Nikhil Thakur is a frontend developer at Cybergineer Solutions in Chandigarh. Explore his storefronts, interactive websites and work on Anviora.",
    keywords: [
      "Nikhil Thakur", "Frontend Developer", "Chandigarh", "Next.js",
      "React", "TypeScript", "GSAP", "Three.js", "Anviora", "Storefronts",
    ],
    authors: [{ name: personalClientConfig.fullName, url: siteUrl }],
    creator: personalClientConfig.fullName,
    publisher: personalClientConfig.fullName,
    classification: "Portfolio",
    category: "technology",
    locale: "en_IN",
    ogImage: {
      url: "/opengraph-image",
      width: 1200,
      height: 630,
      alt: "Nikhil Thakur over blue dithered clouds",
    },
    twitterCreator: "@nxkeeyy",
    icon: "/favicon.svg",
    appleIcon: "/apple-touch-icon.png",
    googleVerification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? "",
    manifest: {
      name: "Nikhil Thakur | Frontend Developer",
      short_name: personalClientConfig.firstName,
      description: "Nikhil Thakur’s websites, storefronts and digital products.",
      start_url: "/",
      display: "standalone",
      background_color: "#fafafa",
      theme_color: "#18181b",
      icons: [
        {
          src: "/favicon.ico",
          sizes: "any",
          type: "image/x-icon",
        },
        {
          src: "/android-chrome-192x192.png",
          sizes: "192x192",
          type: "image/png",
        },
        {
          src: "/android-chrome-512x512.png",
          sizes: "512x512",
          type: "image/png",
        },
      ],
    },
    robots: {
      rules: {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/"],
      },
      sitemap: `${siteUrl}/sitemap.xml`,
    },
    sitemap: [
      { url: siteUrl, changeFrequency: "monthly", priority: 1 },
    ],
  },
  personal: personalClientConfig,
  sectionOrder: [
    "projects",
    "socials",
    "experience",
    "components",
    "skills",
    "about",
    "sponsors",
    "insights",
    "github",
    "testimonials",
    "bookshelf",
    "bookmarks",
    "certifications",
  ],
  sectionFlags: {
    socials: true,
    skills: true,
    components: showComponentGallery,
    about: true,
    testimonials: false,
    projects: true,
    bookmarks: false,
    bookshelf: false,
    certifications: false,
    insights: false,
    sponsors: false,
    experience: true,
    services: false,
    workflow: false,
    github: true,
    contact: false,
  },
  banner: bannerClientConfig,
  about: {
    title: "Hello there!",
    body: aboutItems.map(({ lead, body }) => `${lead} ${body}`).join(" "),
  },
  services: {
    title: "What I build",
    items: [
      "Responsive websites with React, Next.js and Astro.",
      "Online storefronts with Next.js, Supabase and Prisma.",
      "Interactive product pages with GSAP and Three.js.",
    ],
  },
  workflow: { title: "How I work", items: [] },
  contact: {
    title: "Get in touch",
    description: "Have a project or a question about Anviora? Send me a note.",
    pricing: [],
    channels: socialsConfig,
  },
  bookmarks: { title: "Bookmarks", items: [] },
  certifications: { title: "Certificates", items: [] },
};
