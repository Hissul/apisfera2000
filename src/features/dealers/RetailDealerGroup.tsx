import { ArrowUpRight } from "lucide-react";
import { DealerPhones } from "./DealerPhones";
import type { RetailDealerGroup as RetailDealerGroupData } from "./dealerFilters";

type RetailDealerGroupProps = {
  group: RetailDealerGroupData;
};

function dealerCountLabel(count: number): string {
  if (count % 10 === 1 && count % 100 !== 11) return `${count} продавец`;
  if (count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14)) {
    return `${count} продавца`;
  }
  return `${count} продавцов`;
}

export function RetailDealerGroup({ group }: RetailDealerGroupProps) {
  const headingId = `retail-group-${group.dealers[0].id}`;

  return (
    <section aria-labelledby={headingId} className="grid gap-3 border-t border-brand-bronze/25 py-5 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:gap-8">
      <div>
        <h3 id={headingId} className="text-xl font-semibold leading-snug text-brand-bronze">
          {group.location}
        </h3>
        <p className="mt-1 text-sm text-brand-graphite">{dealerCountLabel(group.dealers.length)}</p>
      </div>

      <ul className="min-w-0 divide-y divide-brand-bronze/15">
        {group.dealers.map((dealer) => (
          <li key={dealer.id} className="grid min-w-0 gap-x-6 gap-y-2 py-3 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="min-w-0">
                <h4 className="text-base font-semibold leading-6 text-brand-graphite">
                  {dealer.name ?? "Название продавца не указано в источнике"}
                </h4>
                {dealer.address && (
                  <p className="mt-1 text-sm leading-6 text-brand-graphite">{dealer.address}</p>
                )}
              </div>

              {(dealer.phoneText || dealer.websiteHref) && (
                <div className="flex min-w-0 flex-col items-start gap-1 sm:items-end">
                  <DealerPhones phoneText={dealer.phoneText} variant="retail" />
                  {dealer.websiteHref && (
                    <a
                      href={dealer.websiteHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1 rounded-sm text-sm font-semibold text-brand-bronze underline underline-offset-4 hover:text-brand-graphite focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-graphite"
                    >
                      Сайт продавца <ArrowUpRight aria-hidden="true" size={16} />
                    </a>
                  )}
                </div>
              )}
          </li>
        ))}
      </ul>
    </section>
  );
}
