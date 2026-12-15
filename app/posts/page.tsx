import type { Metadata } from "next";
import Link from "next/link";
import { PixelIcon } from "@/components/shared/pixel-icon";
import { getPosts } from "@/lib/posts";
import { PostList, PostsUnavailable } from "./post-list";

const description = "Notes on programming, technology and the things I learn building for the web.";

export const metadata: Metadata = {
  title: "Posts",
  description,
  alternates: { canonical: "/posts" },
  openGraph: { title: "Posts by Nikhil Thakur", description, url: "/posts" },
  twitter: { title: "Posts by Nikhil Thakur", description },
};

export default async function PostsPage({ searchParams }: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [posts, query] = await Promise.all([getPosts().catch(() => null), searchParams]);
  if (!posts) return <PostsUnavailable />;
  const categories = [...new Set(posts.flatMap(post => post.category ? [post.category] : []))];
  const selected = typeof query.category === "string" ? query.category.toLowerCase() : "";
  const visible = selected ? posts.filter(post => post.category?.toLowerCase() === selected) : posts;

  return (
    <main className="min-h-[65dvh] bg-background pt-24 pb-10">
      <header className="space-y-2 px-6 pb-6">
        <h1 className="flex items-center gap-3 text-3xl font-semibold tracking-tight">
          <PixelIcon symbol="art-notebook" size={38} /> Posts
        </h1>
        <p className="text-sm leading-6 text-muted-foreground">{description}</p>
      </header>
      <nav aria-label="Filter posts by category" className="flex flex-wrap items-center gap-2 border-y border-dashed bg-muted/20 px-5 py-2 sm:px-6">
        {["", ...categories].map(name => {
          const slug = name.toLowerCase();
          return (
            <Link key={name} href={slug ? `/posts?category=${encodeURIComponent(slug)}` : "/posts"}
              aria-current={selected === slug ? "page" : undefined}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted aria-[current=page]:bg-foreground aria-[current=page]:text-background">
              {name || "All"}
            </Link>
          );
        })}
        <span className="ml-auto hidden font-mono text-xs text-muted-foreground sm:inline">
          {visible.length} {visible.length === 1 ? "post" : "posts"}
        </span>
      </nav>
      {visible.length ? <PostList posts={visible} /> : (
        <p className="px-6 py-12 text-muted-foreground">
          {selected ? <>No posts in this category. <Link className="underline" href="/posts">View all posts</Link></> : "No posts yet."}
        </p>
      )}
    </main>
  );
}
