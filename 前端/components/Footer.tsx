import { getMessages, t } from "@/lib/ui";

/**
 * 页脚：版权 + 技术栈标注。
 */
export function Footer() {
  const messages = getMessages();
  const year = new Date().getFullYear();
  return (
    <footer className="cosmic-content mt-24 border-t border-white/5">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-cosmic-starlight/50 sm:flex-row">
        <p>
          {t(messages, "footer.copyright")} · {year}
        </p>
        <p>{t(messages, "footer.builtWith")}</p>
      </div>
    </footer>
  );
}
