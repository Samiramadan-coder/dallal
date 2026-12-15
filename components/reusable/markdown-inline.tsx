import { Link } from "@/i18n/navigation";
import { parseInline } from "@/lib/markdown";

const linkClass = "font-medium text-[#1B6B4A] underline-offset-2 hover:underline";

// **bold**, *italic*, `code` and [links] inside one line of admin text
export default function MarkdownInline({ text }: { text: string }) {
  return parseInline(text).map((token, i) => {
    switch (token.type) {
      case "strong":
        return (
          <strong key={i} className="font-semibold text-foreground">
            {token.text}
          </strong>
        );
      case "em":
        return <em key={i}>{token.text}</em>;
      case "code":
        return (
          <code key={i} className="rounded bg-[#f3eee3] px-1 py-0.5 text-[0.9em]">
            {token.text}
          </code>
        );
      case "link":
        // Same-site paths go through the locale/country-aware Link
        return token.href.startsWith("/") ? (
          <Link key={i} href={token.href} className={linkClass}>
            {token.text}
          </Link>
        ) : (
          <a
            key={i}
            href={token.href}
            className={linkClass}
            {...(/^https?:/i.test(token.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {token.text}
          </a>
        );
      default:
        return token.text;
    }
  });
}
