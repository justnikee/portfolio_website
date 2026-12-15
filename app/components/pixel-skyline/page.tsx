import type { Metadata } from "next";
import { PixelIcon } from "@/components/shared/pixel-icon";
import { ArrowUpRight } from "@/components/shared/site-icons";
import { showComponentGallery } from "@/config/site-client";
import item from "@/public/r/pixel-skyline.json";
import { Playground } from "./playground";

export const metadata: Metadata = {
  title: item.title,
  description: item.description,
  robots: { index: showComponentGallery, follow: showComponentGallery },
  alternates: { canonical: "/components/pixel-skyline" },
  openGraph: { title: item.title, description: item.description, url: "/components/pixel-skyline" },
  twitter: { title: item.title, description: item.description },
};

const props = [
  ["orientation", "upright", "Choose upright or inverted. The station sign stays readable."],
  ["theme", "system", "Follow the OS or force light or dark. The sky is transparent."],
  ["height", "164", "Set a height in pixels or use a CSS length."],
  ["trainSpeed", "1", "Multiply the metro speed. Zero parks the train."],
  ["paused", "false", "Freeze the scene. Reduced motion always takes priority."],
  ["palette", "Theme", "Override haze, far, mid, edge, wall, ink, ice, rose or peach with six-digit hex colours."],
  ["layout", "Centred", "Use a function of grid width and height to position the sun and reserve quiet or transparent areas."],
  ["className, style", "None", "Style the canvas or set a background behind the skyline."],
];

export default function PixelSkylinePage() {
  return (
    <main className="min-h-dvh bg-background pt-24 pb-32">
      <header className="space-y-2 px-6 pb-6">
        <div className="flex items-center gap-3">
          <PixelIcon symbol="art-crt-monitor" size={38} />
          <h1 className="text-3xl font-semibold tracking-tight">{item.title}</h1>
          <a href="#install" className="ml-auto rounded-lg bg-foreground px-3.5 py-2 text-sm font-medium text-background hover:opacity-85">
            Install
          </a>
        </div>
        <p className="text-sm leading-6 text-foreground/70">
          A pixel city for React. Move your pointer across the towers to light up the windows.
        </p>
      </header>
      <Playground />
      <section aria-labelledby="props">
        <h2 id="props" className="section-heading">Props</h2>
        <div className="px-6">
          <table className="w-full text-left text-sm">
            <thead className="text-foreground/65">
              <tr>
                <th className="py-3 pr-4 font-medium">Prop</th>
                <th className="hidden pr-4 font-medium sm:table-cell">Default</th>
                <th className="font-medium">Behaviour</th>
              </tr>
            </thead>
            <tbody>
              {props.map(([name, value, description]) => (
                <tr key={name} className="border-t border-dashed align-top">
                  <th scope="row" className="py-3 pr-3 font-mono text-xs leading-5 font-medium">
                    {name}
                    <span className="block font-sans text-foreground/60 sm:hidden">{value}</span>
                  </th>
                  <td className="hidden py-3 pr-4 font-mono text-xs leading-5 sm:table-cell">{value}</td>
                  <td className="py-3 text-foreground/75">{description}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <a href={item.meta.source} target="_blank" rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-sm hover:underline">
            View source <code className="text-xs text-foreground/60">{item.meta.revision.slice(0, 10)}</code>
            <ArrowUpRight size={14} />
          </a>
        </div>
      </section>
    </main>
  );
}
