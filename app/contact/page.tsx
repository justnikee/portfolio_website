import type { Metadata } from "next";
import { defaultSocialImage } from "../lib/site";
import Contact from "../ui/Contact";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Nikhil Thakur about frontend development and full-stack projects.",
  alternates: { canonical: "/contact" },
  openGraph: { title: "Contact Nikhil Thakur", url: "/contact", images: [defaultSocialImage] },
};

export default function ContactPage() {
  return <main id="main-content"><Contact /></main>;
}
