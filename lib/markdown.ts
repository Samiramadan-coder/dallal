// A small Markdown reader for admin-written content (pages, help articles).
// It returns plain blocks that components render as React elements, never as
// HTML, so the content can't inject markup. Supported: # / ## sections,
// ### headings, paragraphs, - / 1. lists, > quotes (with GitHub's
// [!WARNING] / [!CAUTION] markers) and, inline, **bold**, *italic*, `code`
// and [links](https://…)

export type CalloutVariant = "warning" | "danger" | "info";

export type MarkdownBlock =
  | { type: "p"; text: string }
  | { type: "h4"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "callout"; variant: CalloutVariant; text: string };

export type MarkdownSection = { id: string; title: string; content: MarkdownBlock[] };

export type MarkdownDocument = {
  // Blocks before the first section heading
  intro: MarkdownBlock[];
  sections: MarkdownSection[];
};

const CALLOUT_MARKERS: Record<string, CalloutVariant> = {
  WARNING: "warning",
  CAUTION: "danger",
  IMPORTANT: "danger",
  NOTE: "info",
  TIP: "info",
};

// Unicode-aware, so Arabic headings keep readable anchors
export function slugify(text: string): string {
  return text
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

export function parseMarkdown(markdown: string): MarkdownDocument {
  const doc: MarkdownDocument = { intro: [], sections: [] };
  const usedIds = new Set<string>();
  let blocks = doc.intro;
  let paragraph: string[] = [];
  let list: { items: string[]; ordered: boolean } | null = null;
  let quote: string[] | null = null;

  const flush = () => {
    if (paragraph.length) blocks.push({ type: "p", text: paragraph.join(" ") });
    if (list) blocks.push({ type: "list", ...list });
    if (quote?.length) {
      const marker = /^\[!(\w+)\]\s*/.exec(quote[0]);
      const variant = (marker && CALLOUT_MARKERS[marker[1].toUpperCase()]) || "info";
      const text = [quote[0].slice(marker?.[0].length ?? 0), ...quote.slice(1)]
        .join(" ")
        .trim();
      if (text) blocks.push({ type: "callout", variant, text });
    }
    paragraph = [];
    list = null;
    quote = null;
  };

  for (const raw of markdown.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();

    if (!line || /^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      flush();
      continue;
    }

    const heading = /^(#{1,6})\s+(.*?)\s*#*$/.exec(line);
    if (heading) {
      flush();
      const text = heading[2];
      if (heading[1].length <= 2) {
        let id = slugify(text) || "section";
        for (let n = 2; usedIds.has(id); n++) id = `${slugify(text) || "section"}-${n}`;
        usedIds.add(id);
        const section: MarkdownSection = { id, title: text, content: [] };
        doc.sections.push(section);
        blocks = section.content;
      } else {
        blocks.push({ type: "h4", text });
      }
      continue;
    }

    const quoted = /^>\s?(.*)$/.exec(line);
    if (quoted) {
      if (!quote) flush();
      quote ??= [];
      if (quoted[1]) quote.push(quoted[1]);
      continue;
    }

    const item = /^(?:([-*+])|\d+[.)])\s+(.*)$/.exec(line);
    if (item) {
      const ordered = !item[1];
      if (!list || list.ordered !== ordered) {
        flush();
        list = { items: [], ordered };
      }
      list.items.push(item[2]);
      continue;
    }

    // An indented line continues the last list item
    if (list && /^\s+/.test(raw)) {
      list.items[list.items.length - 1] += ` ${line}`;
      continue;
    }

    if (list || quote) flush();
    paragraph.push(line);
  }

  flush();
  return doc;
}

// The start of a Markdown text as plain text, for meta descriptions
export function markdownExcerpt(markdown: string, length = 160): string {
  return markdown
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, length);
}

export type InlineToken =
  | { type: "text"; text: string }
  | { type: "strong" | "em" | "code"; text: string }
  | { type: "link"; text: string; href: string };

// Only web, mail, phone and same-site links; anything else stays plain text
export function safeHref(href: string): string | null {
  const url = href.trim();
  if (/^(https?:|mailto:|tel:)/i.test(url)) return url;
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  if (url.startsWith("#")) return url;
  return null;
}

// Underscores only count at word edges, so snake_case stays as it is
const INLINE =
  /\*\*(.+?)\*\*|(?<![\p{L}\p{N}])__(.+?)__(?![\p{L}\p{N}])|\*(.+?)\*|(?<![\p{L}\p{N}])_(.+?)_(?![\p{L}\p{N}])|`(.+?)`|\[([^\]]+)\]\(([^)\s]+)\)/gu;

export function parseInline(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let last = 0;

  for (const match of text.matchAll(INLINE)) {
    const index = match.index ?? 0;
    if (index > last) tokens.push({ type: "text", text: text.slice(last, index) });
    const [whole, strong1, strong2, em1, em2, code, label, href] = match;

    if (strong1 ?? strong2) tokens.push({ type: "strong", text: strong1 ?? strong2 });
    else if (em1 ?? em2) tokens.push({ type: "em", text: em1 ?? em2 });
    else if (code) tokens.push({ type: "code", text: code });
    else {
      const safe = safeHref(href);
      tokens.push(safe ? { type: "link", text: label, href: safe } : { type: "text", text: whole });
    }
    last = index + whole.length;
  }

  if (last < text.length) tokens.push({ type: "text", text: text.slice(last) });
  return tokens;
}
