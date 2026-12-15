import { getEnabledComponents } from "@/config/components";
import { projectsConfig } from "@/config/projects";
import { siteConfig } from "@/config/site";
import { showComponentGallery } from "@/config/site-client";
import { getPosts, postPath } from "@/lib/posts";
import { MetadataRoute } from "next";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts().catch(() => []);
  const postEntries: MetadataRoute.Sitemap = posts.map(post => ({
    url: siteConfig.meta.url + postPath(post.slug),
    lastModified: new Date(post.updated_at || post.published_at || post.created_at),
  }));
  const baseEntries: MetadataRoute.Sitemap = siteConfig.meta.sitemap.map(
    (item) => ({
      ...item,
    }),
  );

  const componentEntries: MetadataRoute.Sitemap = [
    {
      url: `${siteConfig.meta.url}/components`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...getEnabledComponents().map((c) => ({
      url: `${siteConfig.meta.url}/components/${c.id}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];

  const projectEntries: MetadataRoute.Sitemap = projectsConfig
    .filter((p) => p.enabled !== false)
    .map((p) => ({
      url: `${siteConfig.meta.url}/project/${p.id}`,
      ...(p.updatedAt
        ? { lastModified: new Date(`${p.updatedAt}T00:00:00Z`) }
        : {}),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));

  return [
    ...baseEntries,
    ...(showComponentGallery ? componentEntries : []),
    ...projectEntries,
    { url: siteConfig.meta.url + "/posts", changeFrequency: "weekly", priority: 0.8 },
    ...postEntries,
  ];
}
