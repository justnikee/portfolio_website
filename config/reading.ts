import type { BookshelfBook } from "@/components/ui/bookshelf";

const volumes = [
  {
    id: "art-of-war",
    title: "The Art of War",
    author: "Sun Tzu",
    description: "Currently reading",
    width: 48,
    height: 266,
  },
  {
    id: "marginalia",
    title: "Marginalia",
    description: "Fragments of ideas worth keeping.",
    width: 43,
    height: 248,
  },
  {
    id: "intellectual-archive",
    title: "The Intellectual Archive",
    description: "An evolving collection of thought.",
    width: 58,
    height: 281,
  },
  {
    id: "thinking",
    title: "Things I've Been Thinking About",
    description: "Informal and personal.",
    width: 40,
    height: 256,
  },
  {
    id: "curiosities",
    title: "A Cabinet of Curiosities",
    description: "Unusual discoveries across disciplines.",
    width: 53,
    height: 286,
  },
  {
    id: "obscure-shelf",
    title: "The Obscure Shelf",
    description: "Unconventional reading.",
    width: 44,
    height: 242,
  },
  {
    id: "periphery",
    title: "Notes from the Periphery",
    description: "Ideas outside the mainstream.",
    width: 50,
    height: 262,
  },
];

export const readingShelf: BookshelfBook[] = volumes.map(
  ({ id, title, author, description, width, height }) => {
    const path = `/images/reading/${id}`;
    return {
      id,
      title,
      author: author ?? "",
      ariaLabel: [title, author, description].filter(Boolean).join(", "),
      spine: { src: `${path}-spine.svg`, width, height },
      cover: { src: `${path}.svg`, width: 180, height: 270, alt: title },
    };
  },
);
