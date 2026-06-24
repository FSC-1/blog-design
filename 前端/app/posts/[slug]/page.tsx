import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, getPosts } from "@/lib/content";
import { getMessages, t } from "@/lib/ui";
import { MarkdownContent } from "@/components/MarkdownContent";
import { estimateReadingMinutes, formatDate } from "@/lib/utils";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://yourname.com";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}) {
  const post = getPost(params.slug);
  if (!post) return {};
  const messages = getMessages();
  const url = `${SITE_URL}/posts/${post.slug}`;
  return {
    title: post.title,
    description: post.excerpt ?? t(messages, "site.description"),
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.excerpt ?? t(messages, "site.description"),
      url,
      siteName: t(messages, "site.title"),
      type: "article",
      images: ["/og.png"],
    },
  };
}

export default function PostDetailPage({ params }: { params: Params }) {
  const post = getPost(params.slug);
  if (!post) notFound();
  const messages = getMessages();
  const readingMinutes = estimateReadingMinutes(post.content);

  return (
    <article className="pt-12 sm:pt-16">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/posts"
          className="inline-flex items-center gap-1 text-sm text-cosmic-starlight/60 transition hover:text-cosmic-magenta"
        >
          ← {t(messages, "post.back")}
        </Link>

        <header className="mt-6">
          <div className="flex flex-wrap items-center gap-3 text-xs text-cosmic-starlight/55">
            <span>
              {t(messages, "post.publishedAt")}{" "}
              <time dateTime={post.publishedAt}>
                {formatDate(post.publishedAt)}
              </time>
            </span>
            <span>· {readingMinutes} {t(messages, "post.readingTime")}</span>
            {post.tags.length > 0 ? (
              <span className="flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <span key={tag} className="pill">
                    {tag}
                  </span>
                ))}
              </span>
            ) : null}
          </div>
          <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
            {post.title}
          </h1>
          {post.excerpt ? (
            <p className="mt-3 text-base text-cosmic-starlight/70">
              {post.excerpt}
            </p>
          ) : null}
        </header>

        <div className="panel mt-8 px-6 py-8 sm:px-10 sm:py-10">
          <MarkdownContent>{post.content}</MarkdownContent>
        </div>
      </div>
    </article>
  );
}
