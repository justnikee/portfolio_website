import "@/app/prose.css";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "@/components/shared/site-icons";
import { personalClientConfig, siteUrl } from "@/config/site-client";
import { coverUrl, getPost, getPosts, postPath } from "@/lib/posts";
import { ArticleBody } from "../article-body";
import { PostDate, PostList, PostsUnavailable } from "../post-list";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug).catch(() => null);
  if (!post) return { title: "Post unavailable", robots: { index: false } };
  const url = postPath(post.slug);
  const title = post.title;
  const description = post.excerpt || undefined;
  const image = coverUrl(post.featured_image);
  const images = image ? [image] : ["/opengraph-image"];
  return {
    title, description, alternates: { canonical: url },
    openGraph: {
      type: "article", title, description, url, images,
      publishedTime: post.published_at || post.created_at,
      authors: [personalClientConfig.fullName],
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const [post, posts] = await Promise.all([
    getPost(slug).catch(() => undefined),
    getPosts().catch(() => []),
  ]);
  if (post === undefined) return <PostsUnavailable />;
  if (!post) notFound();

  const image = coverUrl(post.featured_image);
  const related = posts.filter(item => item.slug !== slug && item.category === post.category).slice(0, 2);
  const article = {
    "@context": "https://schema.org", "@type": "BlogPosting",
    headline: post.title, description: post.excerpt, image,
    datePublished: post.published_at || post.created_at,
    dateModified: post.updated_at || undefined,
    author: { "@type": "Person", name: personalClientConfig.fullName, url: siteUrl },
    url: siteUrl + postPath(post.slug),
  };

  return (
    <main className="bg-background pt-24 pb-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, "\\u003c") }} />
      <article>
        <header className="px-6 pb-6">
          <Link href="/posts" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft size={16} /> All posts
          </Link>
          <h1 className="mt-4 mb-3 text-[1.75rem] leading-tight font-semibold tracking-tight text-balance sm:text-4xl">{post.title}</h1>
          <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground">
            <PostDate post={post} />
            {post.category && (
              <Link className="text-primary hover:underline" href={`/posts?category=${encodeURIComponent(post.category.toLowerCase())}`}>
                {post.category}
              </Link>
            )}
          </div>
        </header>
        {image && <Image src={image} width={1200} height={630} sizes="(max-width: 768px) 100vw, 768px" alt="" className="h-auto w-full" />}
        <div className="border-t border-dashed px-6 py-7 sm:px-10">
          <ArticleBody html={post.content || ""} />
          {!!post.tags?.length && (
            <ul className="mt-8 flex flex-wrap gap-2" aria-label="Tags">
              {post.tags.map(tag => <li key={tag} className="rounded-lg border border-dashed px-2 py-1 font-mono text-xs text-muted-foreground">#{tag}</li>)}
            </ul>
          )}
        </div>
      </article>
      {related.length > 0 && (
        <section aria-label="Related posts">
          <h2 className="section-heading">More in {post.category}</h2>
          <PostList posts={related} />
        </section>
      )}
    </main>
  );
}
