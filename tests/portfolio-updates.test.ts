import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { greetingPeriod } from "@/components/landing/about-greeting";
import { ComponentHighlights } from "@/components/landing/component-highlights";
import { Experience } from "@/components/landing/experience";
import { Skills } from "@/components/landing/skills";
import { readingShelf } from "@/config/reading";
import { siteConfig } from "@/config/site";
import { ArticleBody } from "@/app/posts/article-body";
import { digits } from "@/components/pixel-skyline/pixels";
import { navigationItems } from "@/config/navigation";
import { skillsConfig } from "@/config/skills";
import { getPost, getPosts, postPath } from "@/lib/posts";

describe("Portfolio updates", () => {
  it("lets heading bands separate adjacent sections without extra top borders", () => {
    for (const Section of [Experience, ComponentHighlights, Skills]) {
      const output = renderToStaticMarkup(createElement(Section));
      assert.match(output, /<h2[^>]*section-heading/);
      assert.doesNotMatch(output, /<section[^>]*border-t/);
    }
  });

  it("links small pixel icons to the two playgrounds without loading scene canvases", () => {
    const output = renderToStaticMarkup(createElement(ComponentHighlights));
    assert.deepEqual([...output.matchAll(/<a [^>]*href="([^"]+)"/g)].map(match => match[1]), [
      "/components/pixel-skyline", "/components/pixel-rooftop",
    ]);
    assert.match(output, /#art-pixel-skyline/);
    assert.match(output, /#art-pixel-rooftop/);
    assert.doesNotMatch(output, /<canvas|@akoder|See all/);
  });

  it("shows the current read and six collections without the demo titles", () => {
    assert.ok(siteConfig.sectionOrder.includes("bookshelf"));
    assert.ok(siteConfig.sectionFlags.bookshelf);
    assert.equal(readingShelf.length, 7);
    assert.equal(new Set(readingShelf.map(book => book.id)).size, readingShelf.length);
    assert.equal(readingShelf[0].title, "The Art of War");
    assert.equal(readingShelf[0].ariaLabel, "The Art of War, Sun Tzu, Currently reading");
    for (const book of readingShelf) {
      for (const art of [book.cover, book.spine]) {
        const svg = readFileSync(`public${art.src}`, "utf8");
        assert.ok(svg.includes(`viewBox="0 0 ${art.width} ${art.height}"`));
        assert.ok(svg.includes(`<title>${book.title}</title>`));
      }
    }
  });

  it("greets visitors in local time, with a separate overnight greeting", () => {
    for (const [hour, period] of [[0,"night"], [4,"night"], [5,"morning"], [11,"morning"],
      [12,"afternoon"], [17,"afternoon"], [18,"evening"], [21,"evening"], [22,"night"], [23,"night"]] as const) {
      assert.equal(greetingPeriod(hour), period);
    }
  });

  it("uses 20 for the shared station sign", () => {
    assert.deepEqual(digits.map(row => row.toString(2).padStart(7, "0")), [
      "1110111", "0010101", "1110101", "1000101", "1110111",
    ]);
  });

  it("lists the requested tools and links to posts", () => {
    const category = (name: string) => skillsConfig.filter(s => s.category === name).map(s => s.name);
    assert.deepEqual(category("ai"), ["Codex", "Claude", "Grok Build"]);
    assert.ok(category("backend").includes("Go (Golang)"));
    assert.ok(category("backend").includes("Node.js"));
    assert.ok(navigationItems.some(item => item.href === "/posts"));
  });

  it("renders the editor's formatting without running arbitrary markup", () => {
    const html = '<p style="color:red">Hello <strong>world</strong></p><h3>Section</h3><ul><li><code>hi</code></li></ul>'
      + '<a href="https://example.com" onclick="bad()">read</a><a href="javascript:bad()">unsafe</a><script>bad()</script>';
    const output = renderToStaticMarkup(createElement(ArticleBody, { html }));
    assert.match(output, /<p>Hello <strong>world<\/strong><\/p>/);
    assert.match(output, /<li><code>hi<\/code><\/li>/);
    assert.match(output, /<a href="https:\/\/example.com">read<\/a>/);
    assert.doesNotMatch(output, /script|onclick|color:red|bad\(\)/);
  });

  it("only retrieves published content and preserves the original article paths", async (t) => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.test";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test";
    const requests: URL[] = [];
    t.mock.method(globalThis, "fetch", async (input: URL) => {
      requests.push(input);
      return Response.json([]);
    });
    try {
      assert.deepEqual(await getPosts(), []);
      assert.equal(await getPost("original-slug"), null);
      assert.equal(postPath("my post"), "/posts/my%20post");
      assert.equal(requests.length, 2);
      for (const request of requests) {
        assert.equal(request.searchParams.get("published"), "eq.true");
        assert.doesNotMatch(request.searchParams.get("select")!, /author_id/);
      }
      assert.equal(requests[1].searchParams.get("slug"), "eq.original-slug");
    } finally {
      if (url === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      else process.env.NEXT_PUBLIC_SUPABASE_URL = url;
      if (key === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = key;
    }
  });
});
