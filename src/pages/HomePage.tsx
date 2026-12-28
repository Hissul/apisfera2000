import { ArrowRight } from "lucide-react";
import { useRef } from "react";
import { Link } from "react-router";
import { CompanyAdvantages, CompanyScience, CompanySummary } from "../features/company/CompanySections";
import { HomeContactSection } from "../features/contacts/HomeContactSection";
import { ProductPreview } from "../features/products/ProductPreview";
import "../styles/home.css";
import { useHomeReveal } from "./useHomeReveal";

export function HomePage() {
  const pageRef = useRef<HTMLDivElement>(null);
  useHomeReveal(pageRef);

  return (
    <div className="home-page" ref={pageRef}>
      <section className="home-hero" aria-labelledby="home-hero-title">
        <picture>
          <source
            media="(max-width: 600px)"
            srcSet="/images/hero/hero-mobile-640.webp 640w, /images/hero/hero-mobile-960.webp 960w, /images/hero/hero-mobile-1280.webp 1280w, /images/hero/hero-mobile-1600.webp 1600w, /images/hero/hero-mobile-1800.webp 1800w"
            sizes="600px"
          />
          <img
            className="home-hero__image"
            src="/images/hero/hero-1440.webp"
            srcSet="/images/hero/hero-1120.webp 1120w, /images/hero/hero-1440.webp 1440w, /images/hero/hero-1920.webp 1920w, /images/hero/hero-2560.webp 2560w, /images/hero/hero-3200.webp 3200w"
            sizes="(max-width: 760px) 975px, max(100vw, clamp(870px, 106.5vh, 1140px))"
            alt="Пчёлы на сотах"
            width="1440"
            height="960"
            fetchPriority="high"
            loading="eager"
            decoding="async"
          />
        </picture>
        <div className="home-hero__shade" aria-hidden="true" />
        <div className="home-shell home-hero__inner">
          <div className="home-hero__content">
            <p className="home-kicker home-hero__kicker"><span aria-hidden="true" /> Аписфера 2000 / Ветеринария пчеловодства</p>
            <h1 id="home-hero-title">Наука на страже здоровья пчёл</h1>
            <p className="home-hero__description">
              Разрабатываем препараты для борьбы с болезнями пчёл и работаем в области ветеринарной санитарии пчеловодства.
            </p>
            <div className="home-hero__actions">
              <Link className="home-hero__button" to="/catalogue">
                Смотреть каталог <ArrowRight aria-hidden="true" size={20} />
              </Link>
              <Link className="home-hero__text-link" to="/company">
                О компании <ArrowRight aria-hidden="true" size={17} />
              </Link>
            </div>
          </div>
          <p className="home-hero__footnote">Научно-производственная компания · с 2000 года</p>
        </div>
      </section>
      <CompanyAdvantages />
      <ProductPreview />
      <CompanySummary />
      <CompanyScience />
      <HomeContactSection />
    </div>
  );
}
