import { ArrowUpRight } from "lucide-react";
import { DealerPhones } from "./DealerPhones";

type OnlineStoreRowProps = {
  name: string;
  details: string;
  phoneText: string | null;
  websiteHref?: string | null;
};

export function OnlineStoreRow({
  name,
  details,
  phoneText,
  websiteHref,
}: OnlineStoreRowProps) {
  return (
    <article className="grid min-w-0 gap-x-8 gap-y-2 border-t border-brand-bronze/25 py-5 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_minmax(0,19rem)]">
      <h3 className="min-w-0 text-base font-semibold leading-6 text-brand-graphite">
        {name}
      </h3>

      <p className="min-w-0 text-sm leading-6 text-brand-graphite">
        {details}
      </p>

      {(phoneText || websiteHref) && (
        <div className="flex min-w-0 flex-col items-start gap-1">
          <DealerPhones phoneText={phoneText} variant="online" />
          {websiteHref && (
            <a
              href={websiteHref}
              aria-label={`Сайт магазина «${name}»`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 max-w-full items-center gap-1 rounded-sm text-sm font-semibold text-brand-bronze underline underline-offset-4 hover:text-brand-graphite focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-graphite"
            >
              Перейти на сайт магазина
              <ArrowUpRight aria-hidden="true" className="shrink-0" size={15} />
            </a>
          )}
        </div>
      )}
    </article>
  );
}
