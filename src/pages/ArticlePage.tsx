import { useParams } from "react-router";
import { ArticleDetail } from "../features/articles/ArticleDetail";
import { getArticleBySlug } from "../features/articles/articlesData";
import { NotFoundPage } from "./NotFoundPage";

export function ArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const article = getArticleBySlug(slug);
  return article ? <ArticleDetail article={article} /> : <NotFoundPage />;
}
