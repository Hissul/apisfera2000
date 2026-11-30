import disinfectionText from "./content/27-disinfection.txt?raw";
import varroatozText from "./content/26-varroatoz.txt?raw";
import apistimText from "./content/25-apistim-stumulator.txt?raw";
import amitrazText from "./content/24-amitraz-dlya-lecheniya-pchel.txt?raw";
import { articleSources } from "./articleSources";
import { parseArticleText } from "./articleText";
import type { Article } from "./articleTypes";

export const articles: readonly Article[] = [
  parseArticleText(disinfectionText, articleSources[0], {
    headings: { 8: 2, 15: 2, 30: 2, 49: 2 },
    lists: [
      { first: 6, last: 7, ordered: true },
      { first: 18, last: 20, ordered: false },
      { first: 23, last: 23, ordered: false },
      { first: 33, last: 34, ordered: false },
      { first: 41, last: 42, ordered: false },
    ],
    authorLines: [55, 56],
    organizationLine: 54,
  }),
  parseArticleText(varroatozText, articleSources[1], {
    headings: { 24: 2, 28: 2, 41: 3, 47: 3, 76: 2 },
    lists: [
      { first: 32, last: 37, ordered: false, marker: "none" },
      { first: 64, last: 71, ordered: false, nestedFrom: 67 },
      { first: 74, last: 75, ordered: false },
    ],
    authorLines: [77, 78],
    organizationLine: 79,
  }),
  parseArticleText(apistimText, articleSources[2], {
    headings: { 14: 2 },
    lists: [],
    authorLines: [15],
    organizationLine: 16,
  }),
  parseArticleText(amitrazText, articleSources[3], {
    headings: { 23: 2 },
    lists: [],
    authorLines: [24],
  }),
];

export function getArticleBySlug(slug: string | undefined): Article | null {
  return articles.find((article) => article.slug === slug) ?? null;
}
