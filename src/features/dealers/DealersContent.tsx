import { ArrowUpRight, Search } from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "react-router";
import { Container } from "../../components/Container";
import { onlineStores } from "./dealerData";
import { findRetailDealers, groupRetailDealers } from "./dealerFilters";
import { OnlineStoreRow } from "./OnlineStoreRow";
import { RetailDealerGroup } from "./RetailDealerGroup";

export function DealersContent() {
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const visibleDealers = findRetailDealers(query);
  const visibleGroups = groupRetailDealers(visibleDealers);
  const hasQuery = query.trim().length > 0;

  function clearSearch() {
    setQuery("");
    searchRef.current?.focus();
  }

  return (
    <>
      <section className="bg-brand-cream py-14 sm:py-16">
        <Container>
          <span
            aria-hidden="true"
            className="mb-6 block h-1 w-9 rounded-full bg-brand-gold"
          />
          <h1 className="text-3xl font-semibold tracking-tight text-brand-bronze sm:text-4xl">
            Где купить
          </h1>
          <div className="mt-10 sm:mt-12">
            <h2 className="text-2xl font-semibold tracking-tight text-brand-bronze sm:text-3xl">
              Приобрести продукцию у нас
            </h2>
            <p className="mt-5 max-w-3xl text-base leading-8 text-brand-graphite sm:text-lg">
              ООО «Аписфера 2000» осуществляет прямую продажу продукции юридическим лицам по безналичному расчёту.
            </p>
            <p className="mt-2 max-w-3xl text-base leading-8 text-brand-graphite sm:text-lg">
              Для уточнения наличия, стоимости и условий заказа свяжитесь с компанией.
            </p>
            <Link
              to="/contacts"
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-brand-bronze underline underline-offset-4 hover:text-brand-graphite focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-graphite"
            >
              Контакты компании
              <ArrowUpRight aria-hidden="true" size={16} />
            </Link>
          </div>
        </Container>
      </section>

      <section className="bg-brand-white py-14 sm:py-20">
        <Container>
          <h2 className="text-2xl font-semibold tracking-tight text-brand-bronze sm:text-3xl">
            Интернет-магазины
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-7 text-brand-graphite">
            Наличие продукции и условия доставки уточняйте у продавцов.
          </p>
          <ul className="mt-8 border-b border-brand-bronze/25">
            {onlineStores.map((store) => (
              <li key={store.id}>
                <OnlineStoreRow {...store} />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="bg-brand-white py-14 sm:py-20">
        <Container>
          <h2 className="text-2xl font-semibold tracking-tight text-brand-bronze sm:text-3xl">
            Розничные продавцы
          </h2>
          <div className="mt-7 max-w-xl">
            <label
              htmlFor="dealer-city-search"
              className="block text-sm font-semibold text-brand-graphite"
            >
              Поиск розничных продавцов
            </label>
            <div className="relative mt-2">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-3.5 left-4 text-brand-bronze"
                size={19}
              />
              <input
                ref={searchRef}
                id="dealer-city-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Город, регион или продавец"
                className="min-h-12 w-full rounded-md border border-brand-bronze/30 bg-brand-white py-2 pr-4 pl-11 text-brand-graphite placeholder:text-brand-graphite/70 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-graphite"
              />
            </div>
          </div>

          {hasQuery && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p role="status" className="text-sm text-brand-graphite">
                Найдено: {visibleDealers.length}
              </p>
              <button
                type="button"
                onClick={clearSearch}
                className="cursor-pointer rounded-sm text-sm font-semibold text-brand-bronze underline underline-offset-4 hover:text-brand-graphite focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-graphite"
              >
                Сбросить поиск
              </button>
            </div>
          )}

          {visibleGroups.length ? (
            <div className="mt-8 border-b border-brand-bronze/25">
              {visibleGroups.map((group) => (
                <RetailDealerGroup key={group.location} group={group} />
              ))}
            </div>
          ) : (
            <p role="status" className="mt-8 border-t border-brand-bronze/25 py-6 leading-7 text-brand-graphite">
              По вашему запросу продавцы не найдены
            </p>
          )}

        </Container>
      </section>
    </>
  );
}
