import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { Container } from "../../components/Container";
import type { Article } from "./articleTypes";

export function ArticleList({ articles }: { articles: readonly Article[] }) {
  return (
    <>
      <section className="bg-brand-cream py-12 sm:py-16" aria-labelledby="science-title">
        <Container>
          <span aria-hidden="true" className="mb-6 block h-1 w-9 rounded-full bg-brand-gold" />
          <h1 id="science-title" className="text-3xl font-semibold tracking-tight text-brand-bronze sm:text-4xl">
            Статьи о пчеловодстве
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-8 text-brand-graphite sm:text-lg">
            Научные и практические материалы о здоровье пчёл, профилактике заболеваний и ветеринарно-санитарных мероприятиях
          </p>
        </Container>
      </section>
      <section className="bg-brand-white py-12 sm:py-16" aria-label="Публикации">
        <Container>
          <ul className="border-t border-brand-bronze/25">
            {articles.map((article) => (
              <li key={article.slug} className="border-b border-brand-bronze/25">
                <Link
                  to={`/science/${article.slug}`}
                  className="group flex min-h-24 items-center justify-between gap-5 py-6 text-brand-bronze hover:text-brand-graphite focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-brand-graphite"
                >
                  <span className="min-w-0 text-xl font-semibold leading-snug sm:text-2xl">{article.title}</span>
                  <ArrowUpRight aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" size={22} />
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
