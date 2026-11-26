export type ApiBlog = {
  id: number;
  title: string;
  slug: string;
  lang: string;
  writer: string;
  thumbnail: string;
  content: string;
  created_at: string;
};

export const BLOG_STORAGE_BASE = "https://blog.ritapi.io/storage/";

export function blogThumbnailUrl(thumbnail?: string): string | null {
  if (!thumbnail) return null;
  return thumbnail.startsWith("http")
    ? thumbnail
    : `${BLOG_STORAGE_BASE}${thumbnail}`;
}

export function writerPortrait(writer?: string): string {
  const lower = (writer ?? "").toLowerCase();
  if (lower.includes("patrick") && !lower.includes("sydney")) {
    return "/person/patrick-haouyux.png";
  }
  if (lower.includes("rizal")) return "/person/rizal-hendra-wardana.jpg";
  if (lower.includes("arya")) return "/person/arya-khoirul-hammam.png";
  if (lower.includes("ali")) return "/person/ali-agus.png";
  return "/person/sydney-guy.png";
}

export function formatIsoDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);
  return date.toISOString().slice(0, 10);
}

export function plainExcerpt(content: string): string {
  const clean = content
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_`>\-\[\]()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= 200) return clean;
  return `${clean.slice(0, 197).trimEnd()}…`;
}

export function renderBlogHtml(content: string): string {
  return content
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\n\n/g, "</p><p>")
    .replace(/^(.+)$/gm, "<p>$1</p>")
    .replace(/^# (.+)/gm, "<h1>$1</h1>")
    .replace(/^## (.+)/gm, "<h2>$1</h2>")
    .replace(/^### (.+)/gm, "<h3>$1</h3>")
    .replace(/^#### (.+)/gm, "<h4>$1</h4>")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`(.*?)`/g, "<code>$1</code>")
    .replace(/- (.+)/g, "<li>$1</li>")
    .replace(/(<li>[\s\S]*?<\/li>)/g, "<ul>$1</ul>")
    .replace(/<p><\/p>/g, "")
    .replace(/<p>(<h[1-6]>)/g, "$1")
    .replace(/(<\/h[1-6]>)<\/p>/g, "$1")
    .replace(/<p>(<ul>)/g, "$1")
    .replace(/(<\/ul>)<\/p>/g, "$1");
}
