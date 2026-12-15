import assert from "node:assert/strict";
import { describe, it } from "node:test";

import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { experienceConfig } from "@/config/experience";
import { navigationItems } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { projectsConfig } from "@/config/projects";
import { registryConfig } from "@/config/registry";
import { siteUrl } from "@/config/site-client";
import { buildLlmsFullTxt, buildLlmsTxt, llmsRoutes } from "@/lib/llms";

describe("SEO routes and llms.txt generators", () => {
  it("sitemap() returns non-empty, unique, valid HTTPS URLs covering visible routes and projects", async () => {
    const entries = await sitemap();
    assert.ok(entries.length > 0);

    const urls = entries.map((entry) => entry.url);
    assert.equal(new Set(urls).size, urls.length, "sitemap URLs must be unique");

    for (const url of urls) {
      const parsed = new URL(url);
      assert.equal(parsed.protocol, "https:");
      assert.equal(parsed.origin, siteUrl);
    }

    assert.ok(urls.includes(siteUrl));
    assert.ok(urls.includes(`${siteUrl}/posts`));
    assert.ok(!urls.some((url) => url.startsWith(`${siteUrl}/components`)));
    assert.ok(!urls.includes(`${siteUrl}/testimonials`));
    assert.ok(!urls.includes(`${siteUrl}/sponsor`));

    for (const project of projectsConfig.filter((p) => p.enabled !== false)) {
      assert.ok(
        urls.includes(`${siteUrl}/project/${project.id}`),
        `sitemap missing enabled project ${project.id}`,
      );
    }
  });

  it("robots() allows root crawling, disallows /api/, and points to sitemap.xml", () => {
    const result = robots();
    assert.equal(result.sitemap, `${siteUrl}/sitemap.xml`);

    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
    const wildcardRule = rules.find((rule) => rule.userAgent === "*");
    assert.ok(wildcardRule, "robots must include wildcard userAgent rule");
    assert.equal(wildcardRule.allow, "/");

    const disallowed = Array.isArray(wildcardRule.disallow)
      ? wildcardRule.disallow
      : wildcardRule.disallow
        ? [wildcardRule.disallow]
        : [];
    assert.ok(disallowed.includes("/api/"));
  });

  it("buildLlmsTxt() and buildLlmsFullTxt() emit non-empty markdown with expected routes and no em dashes", async () => {
    const indexTxt = buildLlmsTxt();
    assert.ok(indexTxt.length > 500);
    assert.match(indexTxt, /^# Nikhil Thakur\n/);
    assert.ok(indexTxt.includes(llmsRoutes.full));
    assert.ok(!indexTxt.includes(registryConfig.indexUrl));
    assert.ok(indexTxt.includes(`${siteUrl}/sitemap.xml`));
    assert.equal(indexTxt.includes("\u2014"), false, "llms.txt must not contain em dashes");

    const fullTxt = await buildLlmsFullTxt();
    assert.ok(fullTxt.length > indexTxt.length);
    assert.match(fullTxt, /^# Nikhil Thakur\n/);
    assert.ok(fullTxt.includes("## Projects"));
    assert.ok(fullTxt.includes("## Experience"));
    assert.equal(fullTxt.includes("\u2014"), false, "llms-full.txt must not contain em dashes");

    for (const txt of [indexTxt, fullTxt]) {
      assert.ok(!txt.includes("## Components"));
      assert.ok(!txt.includes(`${siteUrl}/components`));
      assert.ok(!txt.includes("@akoder"));
      assert.ok(!txt.includes("/r/pixel-skyline.json"));
      assert.ok(!txt.includes("/r/pixel-rooftop.json"));
      for (const item of experienceConfig.filter((entry) => entry.enabled !== false)) {
        assert.ok(txt.includes(item.company));
      }
    }
  });

  it("links to Experience and leaves the inherited gallery out of the navigation", () => {
    assert.ok(siteConfig.sectionFlags.experience);
    assert.ok(siteConfig.sectionOrder.includes("experience"));
    assert.ok(navigationItems.some((item) => item.href === "/#experience"));
    assert.ok(siteConfig.sectionFlags.components);
    assert.ok(siteConfig.sectionOrder.includes("components"));
    assert.ok(!navigationItems.some((item) => item.href.startsWith("/components")));
    const enabledProjects = projectsConfig.filter((project) => project.enabled !== false);
    for (const item of experienceConfig) {
      for (const id of item.projects ?? []) {
        assert.ok(enabledProjects.some((project) => project.id === id), id);
      }
    }
  });
});
