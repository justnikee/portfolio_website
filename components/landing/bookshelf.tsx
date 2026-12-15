import { BookshelfLazy } from "@/components/landing/bookshelf-lazy";
import { readingShelf } from "@/config/reading";

export function Bookshelf() {
  return (
    <section className="cv-auto border-y border-dashed pb-4 pt-14 min-[72rem]:pt-4" aria-label="Books">
      <BookshelfLazy books={readingShelf} label="Books and reading collections" revealOnScroll />
    </section>
  );
}
