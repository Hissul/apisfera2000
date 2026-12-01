import type { Article, ArticleBlock, ArticleInline, ArticleListItem } from "./articleTypes";
import type { articleSources } from "./articleSources";

type ArticleSource = (typeof articleSources)[number];

export type ArticleStructure = {
  headings: Readonly<Record<number, 2 | 3>>;
  lists: readonly {
    first: number;
    last: number;
    ordered: boolean;
    marker?: "none";
    nestedFrom?: number;
  }[];
  authorLines: readonly number[];
  organizationLine?: number;
};

function inlineText(line: string): ArticleInline[] {
  const index = line.indexOf("ЛД50");
  if (index < 0) return [line];
  return [line.slice(0, index), "ЛД", { kind: "subscript", text: "50" }, line.slice(index + 4)];
}

function listItem(line: string, nested: boolean): ArticleListItem {
  return { content: inlineText(nested ? line.replace(/^-\s*/, "") : line) };
}

/** Convert the user-provided plain text to semantic blocks without rewriting its wording. */
export function parseArticleText(raw: string, source: ArticleSource, structure: ArticleStructure): Article {
  const lines = raw.replace(/^\uFEFF/, "").split(/\r?\n/);
  while (lines.at(-1) === "") lines.pop();
  const originalTitle = "originalTitle" in source ? source.originalTitle : source.title;
  if (lines[0] !== originalTitle) throw new Error(`Article title mismatch: ${source.slug}`);

  const metadataLines = [...structure.authorLines, ...(structure.organizationLine === undefined ? [] : [structure.organizationLine])];
  const bodyEnd = Math.min(...metadataLines);
  if (!Number.isFinite(bodyEnd) || bodyEnd < 2 || bodyEnd >= lines.length) {
    throw new Error(`Invalid article metadata positions: ${source.slug}`);
  }
  const blocks: ArticleBlock[] = [];
  const used = new Set<number>();

  for (let index = 1; index < bodyEnd;) {
    const line = lines[index];
    if (!line?.trim()) { index++; continue; }

    const headingLevel = structure.headings[index];
    if (headingLevel) {
      blocks.push({ kind: "heading", level: headingLevel, text: line });
      used.add(index++);
      continue;
    }

    const list = structure.lists.find((item) => item.first === index);
    if (list) {
      if (list.last >= bodyEnd || list.first > list.last) throw new Error(`Invalid list range: ${source.slug}`);
      const items: ArticleListItem[] = [];
      for (let lineIndex = list.first; lineIndex <= list.last; lineIndex++) {
        if (!lines[lineIndex]?.trim()) throw new Error(`Empty list item: ${source.slug}:${lineIndex}`);
        used.add(lineIndex);
        if (list.nestedFrom !== undefined && lineIndex >= list.nestedFrom) {
          const parent = items.at(-1);
          if (!parent) throw new Error(`Missing parent list item: ${source.slug}`);
          const children = [...(parent.children ?? []), listItem(lines[lineIndex], true)];
          items[items.length - 1] = { ...parent, children };
        } else {
          items.push(listItem(lines[lineIndex], false));
        }
      }
      blocks.push({ kind: "list", ordered: list.ordered, marker: list.marker, items });
      index = list.last + 1;
      continue;
    }

    blocks.push({ kind: "paragraph", content: inlineText(line) });
    used.add(index++);
  }

  for (let index = 1; index < bodyEnd; index++) {
    if (lines[index]?.trim() && !used.has(index)) {
      throw new Error(`Unrendered article line: ${source.slug}:${index}`);
    }
  }
  const authors = structure.authorLines.map((index) => lines[index]);
  const organization = structure.organizationLine === undefined ? null : lines[structure.organizationLine];
  if (authors.some((name) => !name) || (structure.organizationLine !== undefined && !organization)) {
    throw new Error(`Missing article attribution: ${source.slug}`);
  }
  if (source.authorNames.some((name) => !authors.join(" ").includes(name))) {
    throw new Error(`Article author does not match visible attribution: ${source.slug}`);
  }
  for (let index = bodyEnd; index < lines.length; index++) {
    if (lines[index]?.trim() && !metadataLines.includes(index)) {
      throw new Error(`Unrendered attribution line: ${source.slug}:${index}`);
    }
  }

  return { ...source, blocks, authors, organization };
}
