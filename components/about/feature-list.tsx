import MarkdownInline from "@/components/reusable/markdown-inline";
import { cn } from "@/lib/utils";

export type Feature = { title: string; text: string };

// "**Live prices:** Follow the gold price…" → its title and text. null when
// an item isn't written that way: the list then shows as a plain one
export function toFeatures(items: string[]): Feature[] | null {
  const features = items.map((item) => {
    const match = /^\*\*(.+?)\*\*\s*[:：-]?\s*(.+)$/.exec(item);
    return match && { title: match[1].replace(/\s*[:：]$/, ""), text: match[2] };
  });
  return features.every((f) => f !== null) ? features : null;
}

// Cards for a list of titled points; numbered when the list is ordered
export default function FeatureList({
  features,
  ordered,
  font,
}: {
  features: Feature[];
  ordered: boolean;
  font: string;
}) {
  const List = ordered ? "ol" : "ul";
  return (
    // Flex, not a grid: a last row that isn't full stays centered
    <List className="flex flex-wrap justify-center gap-4">
      {features.map((feature, i) => (
        <li
          key={i}
          className={cn(
            "w-full rounded-2xl border border-[rgba(27,107,74,0.12)] bg-white p-5 shadow-sm sm:w-[calc(50%-0.5rem)]",
            ordered && features.length === 4
              ? "lg:w-[calc(25%-0.75rem)]"
              : "lg:w-[calc(33.333%-0.667rem)]",
          )}
        >
          {ordered ? (
            <span
              aria-hidden
              className={cn(
                font,
                "mb-4 flex size-10 items-center justify-center rounded-xl bg-card text-base font-bold text-primary",
              )}
            >
              {i + 1}
            </span>
          ) : (
            <span aria-hidden className="mb-4 block h-1 w-10 rounded-full bg-primary" />
          )}
          <h3 className={cn(font, "text-lg font-bold leading-snug text-foreground")}>
            {feature.title}
          </h3>
          <p className="mt-2 text-[15px] leading-relaxed text-[#4A4840]">
            <MarkdownInline text={feature.text} />
          </p>
        </li>
      ))}
    </List>
  );
}
