import { ArticleList } from "../features/articles/ArticleList";
import { articles } from "../features/articles/articlesData";

export function ArticleListPage() {
  return <ArticleList articles={articles} />;
}
