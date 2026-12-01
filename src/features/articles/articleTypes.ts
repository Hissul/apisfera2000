export type ArticleInline =
  | string
  | { kind: "strong" | "emphasis" | "subscript" | "superscript"; text: string }
  | { kind: "link"; text: string; href: string };

export type ArticleBlock =
  | { kind: "paragraph"; content: readonly ArticleInline[] }
  | { kind: "heading"; level: 2 | 3; text: string }
  | { kind: "list"; ordered: boolean; marker?: "none"; items: readonly ArticleListItem[] };

export type ArticleListItem = {
  content: readonly ArticleInline[];
  children?: readonly ArticleListItem[];
};

export type Article = {
  slug: string;
  title: string;
  originalTitle?: string;
  seoDescription: string;
  authorNames: readonly string[];
  sourceUrl: string;
  checkedAt: string;
  blocks: readonly ArticleBlock[];
  authors: readonly string[] | null;
  organization: string | null;
};
