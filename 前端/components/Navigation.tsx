import Link from "next/link";
import { getMessages, t } from "@/lib/ui";

/**
 * 顶部导航栏。
 *
 * 文案来自 `i18n.json`，确保可见文本可溯源到 key。
 */
export function Navigation() {
  const messages = getMessages();
  const items: { href: string; label: string }[] = [
    { href: "/", label: t(messages, "nav.home") },
    { href: "/posts", label: t(messages, "nav.posts") },
    { href: "/works", label: t(messages, "nav.works") },
  ];

  return (
    <header className="sticky top-0 z-30">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:rounded-md focus:bg-cosmic-violet/40 focus:px-3 focus:py-1.5 focus:text-sm focus:text-white"
      >
        {t(messages, "nav.skipToContent")}
      </a>
      <nav
        aria-label="主导航"
        className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4 backdrop-blur-md"
      >
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-semibold tracking-wide text-cosmic-starlight transition hover:text-cosmic-magenta"
        >
          <span
            aria-hidden
            className="inline-block h-2 w-2 rounded-full bg-cosmic-magenta shadow-[0_0_10px_2px_rgba(255,46,216,0.7)]"
          />
          {t(messages, "site.title")}
        </Link>
        <ul className="flex items-center gap-1 sm:gap-2">
          {items.map((it) => (
            <li key={it.href}>
              <Link
                href={it.href}
                className="rounded-full px-3 py-1.5 text-sm text-cosmic-starlight/80 transition hover:bg-white/5 hover:text-cosmic-starlight"
              >
                {it.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
