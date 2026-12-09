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
const BLOG_SLUG_RE = /^[a-zA-Z0-9_-]{1,200}$/;

/** Validates a blog slug before forwarding it to upstream blog APIs. */
export function isValidBlogSlug(slug: string): boolean {
  return BLOG_SLUG_RE.test(slug);
}

const STRIP_WITH_CONTENT_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "svg",
  "math",
  "noscript",
  "template",
]);

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "hr",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "ul",
  "ol",
  "li",
  "strong",
  "b",
  "em",
  "i",
  "code",
  "pre",
  "blockquote",
  "a",
  "img",
  "figure",
  "figcaption",
]);

const VOID_TAGS = new Set(["br", "hr", "img"]);
const BLOCK_HTML_PREFIX_RE =
  /^<(?:p|h[1-6]|ul|ol|li|blockquote|pre|hr|figure|figcaption|div|section|article|script|style|iframe|object|embed|svg|math|noscript|template|meta|link|form|img)\b/i;

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  colon: ":",
  tab: "\t",
  newline: "\n",
};

/** Resolves a blog thumbnail path or URL to a safe relative path or https://blog.ritapi.io/ URL. */
export function blogThumbnailUrl(thumbnail?: string): string | null {
  if (!thumbnail) return null;
  const trimmed = thumbnail.trim();
  if (!trimmed || /[\u0000-\u001f\u007f\\]/.test(trimmed) || trimmed.startsWith("//")) {
    return null;
  }

  if (trimmed.startsWith("/")) {
    return trimmed;
  }

  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "https:" && parsed.hostname === "blog.ritapi.io") {
        return parsed.toString();
      }
      return null;
    } catch {
      return null;
    }
  }

  const normalized = trimmed.replace(/^\.\//, "");
  if (!normalized || normalized.startsWith("/")) {
    return null;
  }
  return `${BLOG_STORAGE_BASE}${normalized}`;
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

function escapeHtmlText(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-fA-F]+);?/g, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
    })
    .replace(/&#(\d+);?/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
    })
    .replace(/&([a-zA-Z]+);?/g, (full, name: string) => {
      const mapped = NAMED_ENTITIES[name.toLowerCase()];
      return mapped ?? full;
    });
}

function sanitizeUrl(rawValue: string, allowMailtoAndHash: boolean): string | null {
  const decoded = decodeHtmlEntities(rawValue);
  const compact = decoded.replace(/[\u0000-\u0020\u007f]+/g, "");
  if (!compact) return null;

  const isAllowed =
    /^https?:\/\//i.test(compact) ||
    (compact.startsWith("/") && !compact.startsWith("//") && !compact.startsWith("/\\")) ||
    (allowMailtoAndHash && (compact.startsWith("#") || /^mailto:/i.test(compact)));

  if (!isAllowed) return null;
  return decoded.replace(/[\u0000-\u001f\u007f]/g, "").trim();
}

function parseAttributes(rawAttrs: string): Map<string, string> {
  const attrs = new Map<string, string>();
  let i = 0;
  const len = rawAttrs.length;

  while (i < len) {
    while (i < len && (/[\s/]/.test(rawAttrs[i]))) {
      i++;
    }
    if (i >= len) break;

    const nameStart = i;
    while (i < len && !/[\s=/>]/.test(rawAttrs[i])) {
      i++;
    }
    const name = rawAttrs.slice(nameStart, i).toLowerCase();
    if (!name) {
      i++;
      continue;
    }

    while (i < len && /\s/.test(rawAttrs[i])) {
      i++;
    }

    let value = "";
    if (i < len && rawAttrs[i] === "=") {
      i++;
      while (i < len && /\s/.test(rawAttrs[i])) {
        i++;
      }
      if (i < len && (rawAttrs[i] === '"' || rawAttrs[i] === "'")) {
        const quote = rawAttrs[i++];
        const valStart = i;
        while (i < len && rawAttrs[i] !== quote) {
          i++;
        }
        value = rawAttrs.slice(valStart, i);
        if (i < len && rawAttrs[i] === quote) {
          i++;
        }
      } else {
        const valStart = i;
        while (i < len && !/[\s>]/.test(rawAttrs[i])) {
          i++;
        }
        value = rawAttrs.slice(valStart, i);
      }
    }

    if (!attrs.has(name)) {
      attrs.set(name, value);
    }
  }

  return attrs;
}

function findTagEnd(html: string, start: number): number {
  let quote: string | null = null;
  for (let i = start; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === "<") {
      return -1;
    } else if (ch === ">") {
      return i;
    }
  }
  return -1;
}

function findClosingBlockedTagEnd(html: string, fromIndex: number, tagName: string): number {
  const openRe = new RegExp(`<${tagName}(?:[\\s/>]|$)`, "gi");
  const closeRe = new RegExp(`</${tagName}\\s*>`, "gi");
  let depth = 1;
  let cursor = fromIndex;

  while (cursor < html.length && depth > 0) {
    closeRe.lastIndex = cursor;
    const closeMatch = closeRe.exec(html);
    if (!closeMatch) {
      return html.length;
    }

    openRe.lastIndex = cursor;
    const openMatch = openRe.exec(html);
    if (openMatch && openMatch.index < closeMatch.index) {
      depth++;
      cursor = openMatch.index + openMatch[0].length;
    } else {
      depth--;
      cursor = closeMatch.index + closeMatch[0].length;
    }
  }

  return cursor;
}

function sanitizeBlogHtml(html: string): string {
  let out = "";
  let i = 0;

  while (i < html.length) {
    const lt = html.indexOf("<", i);
    if (lt === -1) {
      out += html.slice(i).replace(/>/g, "&gt;");
      break;
    }

    if (lt > i) {
      out += html.slice(i, lt).replace(/>/g, "&gt;");
    }

    if (html.startsWith("<!--", lt)) {
      const commentEnd = html.indexOf("-->", lt + 4);
      i = commentEnd === -1 ? html.length : commentEnd + 3;
      continue;
    }

    if (html[lt + 1] === "!" || html[lt + 1] === "?") {
      const declEnd = html.indexOf(">", lt + 2);
      i = declEnd === -1 ? html.length : declEnd + 1;
      continue;
    }

    const isClosing = html[lt + 1] === "/";
    const nameMatch = html.slice(lt + (isClosing ? 2 : 1)).match(/^[a-zA-Z][a-zA-Z0-9-]*/);
    if (!nameMatch) {
      out += "&lt;";
      i = lt + 1;
      continue;
    }

    const tagName = nameMatch[0].toLowerCase();
    const afterName = lt + (isClosing ? 2 : 1) + nameMatch[0].length;
    const tagEnd = findTagEnd(html, afterName);
    if (tagEnd === -1) {
      // Unclosed or malformed tag (e.g. unpaired `<script src=x>` without `>` or `<scr<script>`)
      if (!isClosing && STRIP_WITH_CONTENT_TAGS.has(tagName)) {
        i = html.length;
      } else {
        out += "&lt;";
        i = lt + 1;
      }
      continue;
    }

    if (isClosing) {
      if (ALLOWED_TAGS.has(tagName) && !VOID_TAGS.has(tagName)) {
        out += `</${tagName}>`;
      }
      i = tagEnd + 1;
      continue;
    }

    const rawAttrs = html.slice(afterName, tagEnd);
    const isSelfClosing = rawAttrs.trimEnd().endsWith("/");

    if (STRIP_WITH_CONTENT_TAGS.has(tagName)) {
      const canSelfClose = isSelfClosing && tagName !== "script" && tagName !== "style";
      i = canSelfClose ? tagEnd + 1 : findClosingBlockedTagEnd(html, tagEnd + 1, tagName);
      continue;
    }

    if (!ALLOWED_TAGS.has(tagName)) {
      i = tagEnd + 1;
      continue;
    }

    if (tagName === "a") {
      const attrs = parseAttributes(isSelfClosing ? rawAttrs.slice(0, -1) : rawAttrs);
      const safeHref = attrs.has("href") ? sanitizeUrl(attrs.get("href")!, true) : null;
      out += safeHref !== null
        ? `<a href="${escapeAttr(safeHref)}" rel="noopener noreferrer">`
        : "<a>";
    } else if (tagName === "img") {
      const attrs = parseAttributes(isSelfClosing ? rawAttrs.slice(0, -1) : rawAttrs);
      const safeSrc = attrs.has("src") ? sanitizeUrl(attrs.get("src")!, false) : null;
      if (safeSrc !== null) {
        const alt = attrs.get("alt");
        out += alt !== undefined
          ? `<img src="${escapeAttr(safeSrc)}" alt="${escapeAttr(alt)}">`
          : `<img src="${escapeAttr(safeSrc)}">`;
      }
    } else {
      out += `<${tagName}>`;
    }

    i = tagEnd + 1;
  }

  return out.replace(/<p>\s*<\/p>/g, "").trim();
}

function formatEmphasisMarkdown(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

function formatPlainTextMarkdown(text: string): string {
  const protectedTokens: string[] = [];
  const protect = (html: string) => {
    const token = `\u0000TOK${protectedTokens.length}\u0000`;
    protectedTokens.push(html);
    return token;
  };

  let working = text.replace(/`([^`]+)`/g, (_, code: string) => protect(`<code>${escapeHtmlText(code)}</code>`));

  working = working.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt: string, url: string) =>
    protect(`<img src="${escapeAttr(url)}" alt="${escapeAttr(alt)}">`),
  );

  working = working.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label: string, url: string) =>
    protect(`<a href="${escapeAttr(url)}">${formatEmphasisMarkdown(label)}</a>`),
  );

  working = formatEmphasisMarkdown(working);
  return working.replace(/\u0000TOK(\d+)\u0000/g, (_, idx: string) => protectedTokens[Number(idx)] ?? "");
}

function formatInlineMarkdown(text: string): string {
  const out: string[] = [];
  let i = 0;

  while (i < text.length) {
    const tagStart = text.indexOf("<", i);
    if (tagStart === -1) {
      out.push(formatPlainTextMarkdown(text.slice(i)));
      break;
    }
    if (tagStart > i) {
      out.push(formatPlainTextMarkdown(text.slice(i, tagStart)));
    }
    let j = tagStart + 1;
    let quote: '"' | "'" | null = null;
    while (j < text.length) {
      const ch = text[j];
      if (quote) {
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === ">") {
        break;
      }
      j++;
    }
    if (j >= text.length) {
      out.push(formatPlainTextMarkdown(text.slice(tagStart)));
      break;
    }
    out.push(text.slice(tagStart, j + 1));
    i = j + 1;
  }

  return out.join("");
}

function markdownToHtml(content: string): string {
  const lines = content.replace(/\r\n?/g, "\n").split("\n");
  const blocks: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push(`<pre><code>${escapeHtmlText(codeLines.join("\n"))}</code></pre>`);
      continue;
    }

    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      blocks.push(`<h${level}>${formatInlineMarkdown(headingMatch[2].trim())}</h${level}>`);
      i++;
      continue;
    }

    if (/^(?:---+|\*\*\*+)$/.test(trimmed)) {
      blocks.push("<hr>");
      i++;
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(`<li>${formatInlineMarkdown(lines[i].replace(/^[-*]\s+/, "").trim())}</li>`);
        i++;
      }
      blocks.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${formatInlineMarkdown(lines[i].replace(/^\d+\.\s+/, "").trim())}</li>`);
        i++;
      }
      blocks.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^>\s?/, "").trim());
        i++;
      }
      blocks.push(`<blockquote><p>${formatInlineMarkdown(quoteLines.join(" "))}</p></blockquote>`);
      continue;
    }

    if (BLOCK_HTML_PREFIX_RE.test(trimmed)) {
      const htmlLines: string[] = [];
      while (i < lines.length && lines[i].trim() !== "") {
        htmlLines.push(lines[i]);
        i++;
      }
      blocks.push(formatInlineMarkdown(htmlLines.join("\n")));
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(?:#{1,6}\s+|[-*]\s+|\d+\.\s+|>\s?|```|---+$|\*\*\*+$)/.test(lines[i].trim()) &&
      !BLOCK_HTML_PREFIX_RE.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push(`<p>${formatInlineMarkdown(paraLines.join(" "))}</p>`);
  }

  return blocks.join("");
}

/** Converts blog markdown/HTML content to sanitized allowlisted HTML. */
export function renderBlogHtml(content: string): string {
  return sanitizeBlogHtml(markdownToHtml(content));
}
