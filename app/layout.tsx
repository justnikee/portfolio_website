import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./portfolio.css";
import "@fontsource/boldonse/latin-400.css";
import "@fontsource-variable/geist-mono";
import "@fontsource-variable/inter";
import "./opening.css";
import "./showcase.css";
import "./story.css";
import "./closing.css";
import "./pages.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

import Header from "./ui/Header";
import Footer from "./ui/Footer";
import SmoothScrolling from "./components/SmoothScroll";
import LoadingProvider from "./components/LoadingProvider";
import ThemeMusic from "./components/ThemeMusic";
import CustomCursor from "./components/CustomCursor";
import ParallaxController from "./components/ParallaxController";
import { siteUrl, defaultSocialImage } from "./lib/site";
import { prepareIntro } from "./lib/intro";

const displayFont = localFont({ src: "./fonts/Neue Helvetica W04 89 Cm Heavy.woff2", variable: "--font-display", display: "swap", adjustFontFallback: "Arial" });
const bodyFont = localFont({ src: "./fonts/Outfit-VariableFont_wght.woff2", variable: "--font-body", weight: "100 900", display: "swap", adjustFontFallback: "Arial" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Nikhil Thakur — Developer & Product Builder",
    template: "%s | Nikhil Thakur",
  },
  description:
    "Frontend developer building full-stack products. Explore Nikhil Thakur’s web projects, commerce experience, and independent battery digital product passport platform.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Nikhil Thakur",
    images: [{ url: defaultSocialImage, width: 1200, height: 630, alt: "Nikhil Thakur — Developer & Product Builder" }],
  },
  twitter: {
    card: "summary_large_image",
    images: [defaultSocialImage],
  },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: prepareIntro }} />
      </head>
      <body className={`antialiased`}>
        <a href="#main-content" className="skip-link">Skip to content</a>
        <CustomCursor />
        <LoadingProvider>
          <ThemeMusic>
            <Header />
            <SmoothScrolling>{children}</SmoothScrolling>
            <Footer />
          </ThemeMusic>
          <ParallaxController />
        </LoadingProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
