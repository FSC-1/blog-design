import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

/**
 * 内容资源根目录。
 *
 * 设计书规定：内容 Markdown 存放在仓库根的 `资源/` 目录；
 * `前端/` 在部署时是 Vercel 的项目根，所以通过 `../资源/` 访问。
 */
const CONTENT_ROOT = path.join(process.cwd(), "..", "资源");

// ---------- 类型 ----------

export type HomeMeta = {
  title: string;
  excerpt?: string;
  content: string;
};

export type PostMeta = {
  title: string;
  slug: string;
  excerpt?: string;
  cover?: string;
  coverAlt?: string;
  tags: string[];
  publishedAt: string;
  content: string;
};

export type Post = PostMeta;

export type WorkMeta = {
  title: string;
  slug: string;
  excerpt?: string;
  cover?: string;
  coverAlt?: string;
  tags: string[];
  sortOrder: number;
  content: string;
};

type FrontMatter = {
  title?: unknown;
  slug?: unknown;
  excerpt?: unknown;
  cover?: unknown;
  coverAlt?: unknown;
  tags?: unknown;
  publishedAt?: unknown;
  sortOrder?: unknown;
};

// ---------- 工具 ----------

function readMarkdown(filename: string): {
  data: FrontMatter;
  content: string;
} {
  const file = path.join(CONTENT_ROOT, filename);
  const raw = fs.readFileSync(file, "utf8");
  return matter(raw) as unknown as { data: FrontMatter; content: string };
}

function asString(v: unknown, fallback = ""): string {
  if (typeof v === "string" && v.length > 0) return v;
  // gray-matter 会把 ISO 日期解析成 Date 对象；规范化为 ISO 字符串
  if (v instanceof Date && !Number.isNaN(v.getTime())) {
    return v.toISOString().slice(0, 10);
  }
  return fallback;
}

function asStringArray(v: unknown): string[] {
  if (Array.isArray(v)) {
    return v.filter((x): x is string => typeof x === "string");
  }
  return [];
}

function asNumber(v: unknown, fallback: number): number {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

/**
 * 判断 frontmatter 是否声明了 `publishedAt`（Date 或字符串都行）。
 *  - `getPosts()` 用它来筛选文章
 */
function hasPublishedAt(v: unknown): boolean {
  if (typeof v === "string" && v.length > 0) return true;
  if (v instanceof Date && !Number.isNaN(v.getTime())) return true;
  return false;
}

function listMarkdown(): { name: string; data: FrontMatter; content: string }[] {
  if (!fs.existsSync(CONTENT_ROOT)) return [];
  return fs
    .readdirSync(CONTENT_ROOT)
    .filter((n) => n.endsWith(".md"))
    .map((name) => {
      const { data, content } = readMarkdown(name);
      return { name, data, content };
    });
}

function slugFromFilename(name: string): string {
  return name.replace(/\.md$/, "");
}

// ---------- API ----------

export function getHome(): HomeMeta | null {
  const file = path.join(CONTENT_ROOT, "about.md");
  if (!fs.existsSync(file)) return null;
  const { data, content } = readMarkdown("about.md");
  return {
    title: asString(data.title, "About"),
    excerpt: asString(data.excerpt, undefined),
    content,
  };
}

export function getPosts(): PostMeta[] {
  return listMarkdown()
    .filter(({ data }) => hasPublishedAt(data.publishedAt))
    .map(({ name, data, content }) => ({
      title: asString(data.title, slugFromFilename(name)),
      slug: asString(data.slug, slugFromFilename(name)),
      excerpt: asString(data.excerpt, undefined),
      cover: asString(data.cover, undefined),
      coverAlt: asString(data.coverAlt, undefined),
      tags: asStringArray(data.tags),
      publishedAt: asString(data.publishedAt),
      content,
    }))
    .sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
}

export function getPost(slug: string): Post | null {
  const target = getPosts().find((p) => p.slug === slug);
  return target ?? null;
}

export function getWorks(): WorkMeta[] {
  return listMarkdown()
    .filter(({ data }) => data.sortOrder !== undefined)
    .map(({ name, data, content }) => ({
      title: asString(data.title, slugFromFilename(name)),
      slug: asString(data.slug, slugFromFilename(name)),
      excerpt: asString(data.excerpt, undefined),
      cover: asString(data.cover, undefined),
      coverAlt: asString(data.coverAlt, undefined),
      tags: asStringArray(data.tags),
      sortOrder: asNumber(data.sortOrder, 999),
      content,
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder);
}
