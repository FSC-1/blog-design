import { getWorks } from "@/lib/content";
import { getMessages, t } from "@/lib/ui";
import { MarkdownContent } from "@/components/MarkdownContent";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://yourname.com";

export async function generateMetadata() {
  const messages = getMessages();
  return {
    title: t(messages, "nav.works"),
    description: t(messages, "site.description"),
    alternates: { canonical: `${SITE_URL}/works` },
    openGraph: {
      title: t(messages, "nav.works"),
      description: t(messages, "site.description"),
      url: `${SITE_URL}/works`,
      siteName: t(messages, "site.title"),
      type: "website",
      images: ["/og.png"],
    },
  };
}

export default function WorksPage() {
  const works = getWorks();
  const messages = getMessages();

  return (
    <div className="pt-12 sm:pt-16">
      <header className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold text-white sm:text-4xl">
          {t(messages, "nav.works")}
        </h1>
        <p className="mt-2 text-cosmic-starlight/60">
          {t(messages, "site.description")}
        </p>
      </header>

      {works.length === 0 ? (
        <p className="mx-auto mt-12 max-w-3xl text-cosmic-starlight/60">
          暂无作品
        </p>
      ) : (
        <ul className="mx-auto mt-10 grid max-w-4xl gap-6">
          {works.map((w) => (
            <li key={w.slug} className="panel px-6 py-7 sm:px-8 sm:py-9">
              <div className="flex flex-wrap items-center gap-3 text-xs text-cosmic-starlight/55">
                <span className="rounded-full bg-cosmic-violet/20 px-2 py-0.5 font-mono text-cosmic-starlight/70">
                  #{w.sortOrder}
                </span>
                {w.tags.length > 0 ? (
                  <span className="flex flex-wrap gap-1.5">
                    {w.tags.map((tag) => (
                      <span key={tag} className="pill">
                        {tag}
                      </span>
                    ))}
                  </span>
                ) : null}
              </div>
              <h2 className="mt-2 text-xl font-semibold text-white sm:text-2xl">
                {w.title}
              </h2>
              {w.excerpt ? (
                <p className="mt-2 text-sm text-cosmic-starlight/70 sm:text-base">
                  {w.excerpt}
                </p>
              ) : null}
              <div className="mt-5">
                <MarkdownContent>{w.content}</MarkdownContent>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
