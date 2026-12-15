import "server-only";

import { cache } from "react";

export type PostSummary = {
  title: string;
  slug: string;
  category: string | null;
  excerpt: string | null;
  reading_time: number | null;
  featured_image: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string | null;
};

export type Post = PostSummary & { content: string; tags: string[] | null };

const fields = "title,slug,category,excerpt,reading_time,featured_image,published_at,created_at,updated_at";

// Only anonymous, published reads belong in the shared cache. Never forward a
// visitor session or request the author/admin fields from the original editor.
async function published<T>(select: string, slug?: string): Promise<T[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Posts are not configured");

  const endpoint = new URL("/rest/v1/posts", url);
  endpoint.searchParams.set("select", select);
  endpoint.searchParams.set("published", "eq.true");
  endpoint.searchParams.set("order", "published_at.desc.nullslast,created_at.desc");
  if (slug) {
    endpoint.searchParams.set("slug", `eq.${slug}`);
    endpoint.searchParams.set("limit", "1");
  }
  const response = await fetch(endpoint, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    next: { revalidate: 60 },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Posts request failed (${response.status})`);
  return response.json();
}

export const getPosts = cache(() => published<PostSummary>(fields));

export const getPost = cache(async (slug: string) => {
  if (!slug || slug.includes("/") || slug.length > 255) return null;
  const [post] = await published<Post>(`${fields},content,tags`, slug);
  return post ?? null;
});

export function postPath(slug: string) {
  return `/posts/${encodeURIComponent(slug)}`;
}

export function coverUrl(src: string | null) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!src || !base || !URL.canParse(src)) return undefined;
  const url = new URL(src);
  if (url.origin !== new URL(base).origin || !url.pathname.startsWith("/storage/v1/object/public/post-images/")) {
    return undefined;
  }
  return url.href;
}
