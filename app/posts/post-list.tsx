import Link from "next/link";
import { ArrowUpRight } from "@/components/shared/site-icons";
import { PixelIcon } from "@/components/shared/pixel-icon";
import { postPath, type PostSummary } from "@/lib/posts";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata",
});

export function PostDate({ post }: { post: PostSummary }) {
  const date = post.published_at || post.created_at;
  return (
    <>
      <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
      {post.reading_time && post.reading_time > 0 ? <span>{post.reading_time} min read</span> : null}
    </>
  );
}

function sticker(slug: string) {
  if (slug.includes("gpu")) return "chip";
  if (slug.includes("astro")) return "earth";
  if (slug.includes("coding")) return "terminal";
  return "notebook";
}

export function PostList({ posts }: { posts: PostSummary[] }) {
  return (
    <ul className="divide-y divide-dashed">
      {posts.map(post => (
        <li key={post.slug}>
          <Link href={postPath(post.slug)}
            className="group flex items-start gap-3 px-5 py-5 hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:gap-5 sm:px-6 sm:py-6">
            <PixelIcon symbol={`art-${sticker(post.slug)}`} size={40} className="mt-1 size-8 shrink-0 sm:size-10" />
            <div className="min-w-0 grow">
              <div className="mb-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-muted-foreground">
                <PostDate post={post} />
                {post.category && <span className="text-primary">{post.category}</span>}
              </div>
              <h2 className="text-base leading-snug font-semibold tracking-tight text-pretty group-hover:underline group-hover:underline-offset-4 sm:text-lg">
                {post.title}
              </h2>
              {post.excerpt && <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-muted-foreground">{post.excerpt}</p>}
            </div>
            <ArrowUpRight size={16} className="mt-1 shrink-0 text-muted-foreground group-hover:text-foreground" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function PostsUnavailable() {
  return (
    <main className="min-h-[55dvh] px-6 pt-28 pb-12">
      <h1 className="text-2xl font-semibold">Posts are temporarily unavailable</h1>
      <p className="mt-2 text-muted-foreground">Please try again later or <Link className="underline" href="/">return home</Link>.</p>
    </main>
  );
}
