import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CosmicBlackHole } from "@/components/CosmicBlackHole";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { getMessages, t } from "@/lib/ui";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://yourname.com";

export const viewport: Viewport = {
  themeColor: "#030008",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: t(getMessages(), "site.title"),
    template: `%s · ${t(getMessages(), "site.title")}`,
  },
  description: t(getMessages(), "site.description"),
  openGraph: {
    title: t(getMessages(), "site.title"),
    description: t(getMessages(), "site.description"),
    type: "website",
    siteName: t(getMessages(), "site.title"),
    images: ["/og.png"],
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen overflow-x-hidden">
        {/* 全屏动态宇宙黑洞背景（fixed 满屏，不参与文档流） */}
        <CosmicBlackHole />
        <div className="cosmic-content flex min-h-screen flex-col">
          <Navigation />
          <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-6 pb-12">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
