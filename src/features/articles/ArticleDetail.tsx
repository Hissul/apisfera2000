import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";
import { Container } from "../../components/Container";
import { ArticleContent } from "./ArticleContent";
import type { Article } from "./articleTypes";

export function ArticleDetail({ article }: { article: Article }) {
  return (
    <article className="bg-brand-white">
      <header className="bg-brand-cream py-10 sm:py-14">
        <Container>
          <nav aria-label="Хлебные крошки" className="max-w-4xl text-sm leading-6 text-brand-bronze">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <li><Link to="/" className="underline underline-offset-4 hover:text-brand-graphite focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-graphite">Главная</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link to="/science" className="underline underline-offset-4 hover:text-brand-graphite focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-graphite">Статьи о пчеловодстве</Link></li>
              <li aria-hidden="true">/</li>
              <li className="text-brand-graphite" aria-current="page">{article.title}</li>
            </ol>
          </nav>
          <h1 className="mt-7 max-w-4xl text-3xl font-medium leading-tight tracking-tight text-brand-bronze [overflow-wrap:anywhere] sm:text-4xl lg:text-[44px]">
            {article.title}
          </h1>
        </Container>
      </header>
      <div className="py-12 sm:py-16">
        <Container>
          <div className="max-w-[800px]">
            <ArticleContent blocks={article.blocks} />
            {(article.authors?.length || article.organization) && (
              <footer className="mt-12 border-t border-brand-bronze/25 pt-6 text-sm leading-7 text-brand-graphite">
                {article.authors?.length ? <p>{article.authors.join(", ")}</p> : null}
                {article.organization ? <p>{article.organization}</p> : null}
              </footer>
            )}
            <Link to="/science" className="mt-10 inline-flex min-h-11 items-center gap-2 border-b border-brand-bronze text-sm font-semibold text-brand-bronze hover:text-brand-graphite focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-graphite">
              <ArrowLeft aria-hidden="true" size={18} /> Все статьи
            </Link>
          </div>
        </Container>
      </div>
    </article>
  );
}
