import type { ReactNode } from "react";
import type { ArticleBlock, ArticleInline, ArticleListItem } from "./articleTypes";

function renderInline(item: ArticleInline, index: number): ReactNode {
  if (typeof item === "string") return item;
  switch (item.kind) {
    case "strong": return <strong key={index} className="font-semibold">{item.text}</strong>;
    case "emphasis": return <em key={index}>{item.text}</em>;
    case "subscript": return <sub key={index}>{item.text}</sub>;
    case "superscript": return <sup key={index}>{item.text}</sup>;
    case "link": return <a key={index} href={item.href} className="text-brand-bronze underline underline-offset-4 hover:text-brand-graphite focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-graphite">{item.text}</a>;
  }
}

function renderBlock(block: ArticleBlock, index: number): ReactNode {
  switch (block.kind) {
    case "paragraph":
      return <p key={index}>{block.content.map(renderInline)}</p>;
    case "heading":
      return block.level === 2
        ? <h2 key={index} className="pt-5 text-2xl font-semibold leading-snug text-brand-bronze sm:text-[28px]">{block.text}</h2>
        : <h3 key={index} className="pt-3 text-xl font-semibold leading-snug text-brand-bronze sm:text-2xl">{block.text}</h3>;
    case "list": {
      const renderItem = (item: ArticleListItem, itemIndex: number) => (
        <li key={itemIndex}>
          {item.content.map(renderInline)}
          {item.children && (
            <ul className="mt-3 list-disc space-y-2 pl-6 marker:text-brand-bronze">
              {item.children.map(renderItem)}
            </ul>
          )}
        </li>
      );
      const items = block.items.map(renderItem);
      const className = block.marker === "none"
        ? "list-none space-y-3 pl-0"
        : "space-y-3 pl-6 marker:text-brand-bronze";
      return block.ordered
        ? <ol key={index} className={`list-decimal ${className}`}>{items}</ol>
        : <ul key={index} className={`list-disc ${className}`}>{items}</ul>;
    }
  }
}

export function ArticleContent({ blocks }: { blocks: readonly ArticleBlock[] }) {
  return (
    <div className="space-y-6 [overflow-wrap:anywhere] text-base leading-[1.7] text-brand-graphite sm:text-[17px]">
      {blocks.map(renderBlock)}
    </div>
  );
}
