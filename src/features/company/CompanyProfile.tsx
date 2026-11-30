import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { Container } from "../../components/Container";
import { companyAboutImage, companyPage } from "./companyContent";
import "./company.css";

export function CompanyProfile() {
  return (
    <article className="company-page">
      <section className="bg-brand-cream py-14 sm:py-20" aria-labelledby="company-title">
        <Container>
          <div className="max-w-3xl">
            <span
              aria-hidden="true"
              className="mb-6 block h-1 w-9 rounded-full bg-brand-gold"
            />
            <h1
              id="company-title"
              className="text-3xl font-semibold tracking-tight text-brand-bronze sm:text-4xl"
            >
              {companyPage.title}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-brand-graphite sm:text-lg">
              {companyPage.introduction}
            </p>
          </div>
        </Container>
      </section>

      <section className="company-page__story" aria-labelledby="company-story-title">
        <div className="company-page__shell">
          <h2 id="company-story-title" className="company-page__story-title">
            {companyPage.storyTitle}
          </h2>
          <div className="company-page__story-grid">
            <img
              src={companyAboutImage.src}
              alt={companyAboutImage.alt}
              width={companyAboutImage.width}
              height={companyAboutImage.height}
              loading="lazy"
              decoding="async"
            />
            <div className="company-page__notes">
              <h2 id="company-history-title" className="company-page__label">
                {companyPage.history.label}
              </h2>
              <p className="company-page__year">{companyPage.history.year}</p>
              <p className="company-page__caption">{companyPage.history.caption}</p>
              <hr className="company-page__rule" />
              <h2 className="company-page__label">{companyPage.activity.label}</h2>
              <p className="company-page__activity">{companyPage.activity.text}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="company-page__columns" aria-label="Разработки и производство">
        <div className="company-page__shell">
          <div className="company-page__columns-grid">
            {companyPage.columns.map((column, index) => (
              <article key={column.title}>
                <h2>{column.title}</h2>
                <p>{column.text}</p>
                {index === 0 && (
                  <Link className="company-page__catalogue" to="/science">
                    Статьи о пчеловодстве
                    <ArrowUpRight aria-hidden="true" size={20} />
                  </Link>
                )}
                {index === companyPage.columns.length - 1 && (
                  <Link className="company-page__catalogue" to="/catalogue">
                    Смотреть каталог
                    <ArrowUpRight aria-hidden="true" size={20} />
                  </Link>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
    </article>
  );
}
