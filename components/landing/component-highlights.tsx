import Link from "next/link";
import { PixelIcon } from "@/components/shared/pixel-icon";
import { ArrowUpRight } from "@/components/shared/site-icons";

const components = [
  { id: "pixel-skyline", title: "Pixel skyline", summary: "City towers and a passing metro." },
  { id: "pixel-rooftop", title: "Pixel rooftop", summary: "A cat on the rooftop at dusk." },
];

export function ComponentHighlights() {
  return (
    <section aria-labelledby="components-title">
      <h2
        id="components-title"
        className="section-heading flex min-h-16 items-center min-[72rem]:min-h-0"
      >
        Components
      </h2>
      <div className="grid divide-y divide-dashed sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        {components.map(({ id, title, summary }) => (
          <Link
            key={id}
            href={`/components/${id}`}
            prefetch={false}
            className="group flex items-center gap-4 px-6 py-4 transition-colors hover:bg-muted/20 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          >
            <PixelIcon
              symbol={`art-${id}`}
              size={32}
              className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5"
            />
            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-medium">
                {title}
                <ArrowUpRight className="size-3 text-muted-foreground group-hover:text-foreground" />
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{summary}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
