import Link from "next/link";
import { getPosts } from "@/lib/content";
import { getMessages, t } from "@/lib/ui";
import { formatDate } from "@/lib/utils";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://yourname.com";

export async function generateMetadata() {
  const messages = getMessages();
  return {
    title: t(messages, "nav.posts"),
    description: t(messages, "site.description"),
    alternates: { canonical: `${SITE_URL}/posts` },
    openGraph: {
      title: t(messages, "nav.posts"),
      description: t(messages, "site.description"),
      url: `${SITE_URL}/posts`,
      siteName: t(messages, "site.title"),
      type: "website",
      images: ["/og.png"],
    },
  };
}

export default function PostsIndex() {
  const posts = getPosts();
  const messages = getMessages();

  return (
    <div className="pt-12 sm:pt-16">
      <header className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold text-white sm:text-4xl">
          {t(messages, "nav.posts")}
        </h1>
        <p className="mt-2 text-cosmic-starlight/60">
          {t(messages, "site.description")}
        </p>
      </header>

      {posts.length === 0 ? (
        <p className="mx-auto mt-12 max-w-3xl text-cosmic-starlight/60">
          暂无文章
        </p>
      ) : (
        <ul className="mx-auto mt-10 grid max-w-3xl gap-4">
          {posts.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/posts/${p.slug}`}
                className="panel group block px-6 py-5 transition hover:border-cosmic-magenta/40 hover:bg-white/[0.06]"
              >
                <div className="flex flex-wrap items-center gap-3 text-xs text-cosmic-starlight/55">
                  <time dateTime={p.publishedAt}>
                    {formatDate(p.publishedAt)}
                  </time>
                  {p.tags.length > 0 ? (
                    <span className="flex flex-wrap gap-1.5">
                      {p.tags.map((tag) => (
                        <span key={tag} className="pill">
                          {tag}
                        </span>
                      ))}
                    </span>
                  ) : null}
                </div>
                <h2 className="mt-2 text-lg font-semibold text-white transition group-hover:text-cosmic-magenta sm:text-xl">
                  {p.title}
                </h2>
                {p.excerpt ? (
                  <p className="mt-1 line-clamp-2 text-sm text-cosmic-starlight/65">
                    {p.excerpt}
                  </p>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
