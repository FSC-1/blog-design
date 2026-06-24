import Link from "next/link";
import { getMessages, t } from "@/lib/ui";

export default function NotFound() {
  const messages = getMessages();
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center justify-center pt-32 text-center">
      <p className="text-sm uppercase tracking-[0.3em] text-cosmic-magenta/80">
        404
      </p>
      <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
        {t(messages, "error.notFound")}
      </h1>
      <p className="mt-3 text-cosmic-starlight/65">
        {t(messages, "error.notFoundDesc")}
      </p>
      <Link href="/" className="btn-primary mt-8">
        {t(messages, "nav.home")}
      </Link>
    </div>
  );
}
