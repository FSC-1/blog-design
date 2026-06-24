import Link from "next/link";
import { getHome } from "@/lib/content";
import { getMessages, t } from "@/lib/ui";
import { MarkdownContent } from "@/components/MarkdownContent";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://yourname.com";

export async function generateMetadata() {
  const messages = getMessages();
  return {
    title: t(messages, "site.title"),
    description: t(messages, "site.description"),
    alternates: { canonical: `${SITE_URL}/` },
    openGraph: {
      title: t(messages, "site.title"),
      description: t(messages, "site.description"),
      url: `${SITE_URL}/`,
      siteName: t(messages, "site.title"),
      type: "website",
      images: ["/og.png"],
    },
  };
}

export default function HomePage() {
  const home = getHome();
  const messages = getMessages();

  return (
    <div className="pt-12 sm:pt-20">
      {/* Hero：站点标题 + 简介 + 行动按钮 */}
      <section className="panel-strong mx-auto max-w-3xl px-6 py-10 sm:px-10 sm:py-14 animate-fade-in">
        <p className="mb-3 text-sm uppercase tracking-[0.3em] text-cosmic-magenta/80">
          {t(messages, "site.title")}
        </p>
        <h1 className="text-3xl font-bold leading-tight text-white sm:text-5xl">
          {home?.title ?? t(messages, "site.title")}
        </h1>
        {home?.excerpt ? (
          <p className="mt-4 text-base text-cosmic-starlight/75 sm:text-lg">
            {home.excerpt}
          </p>
        ) : null}
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/works" className="btn-primary">
            {t(messages, "home.viewWorks")}
          </Link>
          <Link href="/posts" className="btn-ghost">
            {t(messages, "home.viewPosts")}
          </Link>
        </div>
      </section>

      {/* About 主体（渲染自 about.md） */}
      {home?.content ? (
        <section className="panel mx-auto mt-10 max-w-3xl px-6 py-8 sm:px-10 sm:py-12 animate-fade-in">
          <MarkdownContent>{home.content}</MarkdownContent>
        </section>
      ) : null}
    </div>
  );
}
