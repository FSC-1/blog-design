import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";

/**
 * Markdown 渲染：GFM + 标题锚点。
 *
 * 设计书要求：
 *  - 启用 GFM（表格、删除线、任务列表等）
 *  - 标题自动生成 id（rehype-slug）
 *
 * 注：shiki / rehype-pretty-code 在 Next 14.2 + Node 24 下 SSG 期间
 * 会有 WASM 同步加载的兼容问题。当前内容无代码块，因此不接入代码高亮。
 * 如需启用，可改用基于 highlight.js 的轻量插件。
 */
export function MarkdownContent({ children }: { children: string }) {
  return (
    <div className="prose-cosmic max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug]}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
