import type { MetadataRoute } from "next";
import { getPosts, getWorks } from "@/lib/content";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://yourname.com";

/**
 * 设计书规定：枚举静态页 + 所有文章/作品详情。
 *  - PATHS: ['', '/posts', '/works']
 *  - 文章：/posts/<slug> 每篇一条
 *  - 作品：当前无详情页（works 不分 slug），但保留接口以便将来扩展
 */
const STATIC_PATHS = ["", "/posts", "/works"];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const items: MetadataRoute.Sitemap = STATIC_PATHS.map((p) => ({
    url: `${SITE_URL}${p}`,
    lastModified,
    changeFrequency: "monthly",
    priority: p === "" ? 1.0 : 0.7,
  }));
  for (const post of getPosts()) {
    items.push({
      url: `${SITE_URL}/posts/${post.slug}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }
  for (const w of getWorks()) {
    items.push({
      url: `${SITE_URL}/works/${w.slug}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    });
  }
  return items;
}
