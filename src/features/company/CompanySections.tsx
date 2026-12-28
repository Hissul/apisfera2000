import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { companyAdvantages, companyProfile, companySummary } from "./companyContent";

export function CompanyAdvantages() {
  return (
    <section className="home-approach" aria-labelledby="home-approach-title">
      <div className="home-shell home-approach__grid">
        <div data-reveal="block">
          <p className="home-kicker"><span aria-hidden="true" /> Наш подход</p>
          <h2 id="home-approach-title" className="home-section-title">Внимание к здоровью пчелиной семьи</h2>
        </div>
        <ol className="home-approach__list" data-reveal="steps">
          {companyAdvantages.map(({ title, description }, index) => (
            <li key={title}>
              <span className="home-approach__number">0{index + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function CompanySummary() {
  return (
    <section className="home-story" aria-labelledby="home-story-title">
      <div className="home-shell home-story__grid">
        <div className="home-story__visual" data-reveal="media">
          <img
            src="/images/company/company-960.webp"
            srcSet="/images/company/company-480.webp 480w, /images/company/company-768.webp 768w, /images/company/company-960.webp 960w, /images/company/company-1280.webp 1280w, /images/company/company-1600.webp 1600w, /images/company/company-1920.webp 1920w"
            sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 900px) calc(100vw - 64px), min(calc((100vw - 64px - clamp(34px, 4.5vw, 68px)) * 0.636), 730px)"
            alt="Пчеловод осматривает рамку с сотами"
            width="960"
            height="640"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="home-story__copy" data-reveal="block">
          <p className="home-kicker"><span aria-hidden="true" /> О компании</p>
          <h2 id="home-story-title" className="home-section-title">Опыт и научный подход — для пчеловодства</h2>
          <p>{companySummary}</p>
          <Link className="home-arrow-link" to="/company">
            Узнать о компании <ArrowUpRight aria-hidden="true" size={20} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function CompanyScience() {
  const research = companyProfile.sections.find((section) => section.id === "research");

  return (
    <section className="home-science" aria-labelledby="home-science-title">
      <div className="home-shell home-science__grid">
        <div className="home-science__copy" data-reveal="block">
          <p className="home-kicker"><span aria-hidden="true" /> Научная деятельность</p>
          <h2 id="home-science-title" className="home-section-title">От задач пасеки к разработке препаратов</h2>
          {research && <p>{research.text}</p>}
        </div>
        <div className="home-science__visual" data-reveal="media">
          <img
            src="/images/company/research-960.webp"
            srcSet="/images/company/research-480.webp 480w, /images/company/research-768.webp 768w, /images/company/research-960.webp 960w, /images/company/research-1280.webp 1280w, /images/company/research-1600.webp 1600w"
            sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 900px) calc(100vw - 64px), min(calc((100vw - 64px - clamp(40px, 6vw, 86px)) * 0.5), 565px)"
            alt="Исследователь изучает образец с помощью микроскопа"
            width="960"
            height="1440"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </section>
  );
}
