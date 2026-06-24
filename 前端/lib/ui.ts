import fs from "node:fs";
import path from "node:path";

/**
 * UI 文案 JSON 路径（与 lib/content.ts 的 CONTENT_ROOT 同级）。
 */
const I18N_PATH = path.join(process.cwd(), "..", "资源", "i18n.json");

/**
 * 在构建时读取 UI 文案 JSON，并返回扁平 key 字典。
 *
 * 缺省返回空字典而不是抛错，避免开发期单条文案缺失就崩。
 */
export function getMessages(): Record<string, string> {
  if (!fs.existsSync(I18N_PATH)) return {};
  const raw = fs.readFileSync(I18N_PATH, "utf8");
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object") {
      return parsed as Record<string, string>;
    }
    return {};
  } catch {
    return {};
  }
}

/**
 * 类型化文案取值，缺省回退到 key 本身（开发期不出现 undefined）。
 */
export function t(messages: Record<string, string>, key: string): string {
  return messages[key] ?? key;
}
