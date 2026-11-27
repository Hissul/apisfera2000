import { Phone } from "lucide-react";
import { parsePhoneNumbers } from "./dealerPhone";

type DealerPhonesProps = {
  phoneText: string | null;
  variant: "online" | "retail";
};

export function DealerPhones({ phoneText, variant }: DealerPhonesProps) {
  const phones = parsePhoneNumbers(phoneText);
  if (phones.length === 0) return null;

  const textSize = variant === "online" ? "text-[13px] lg:text-base" : "text-sm";

  return (
    <ul className={`flex min-h-11 min-w-0 flex-wrap items-center gap-x-4 gap-y-1 ${variant === "retail" ? "sm:justify-end" : ""}`}>
      {phones.map((phone, index) => (
        <li key={`${index}-${phone.display}`} className="min-w-0">
          {phone.isValid && phone.href ? (
            <a
              href={phone.href}
              aria-label={`Позвонить: ${phone.display}`}
              className={`inline-flex min-h-11 max-w-full items-center gap-1.5 rounded-sm font-semibold text-brand-bronze underline underline-offset-4 hover:text-brand-graphite focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-graphite ${textSize}`}
            >
              <Phone aria-hidden="true" className="shrink-0" size={16} />
              <span className="break-all">{phone.display}</span>
            </a>
          ) : (
            <span className={`inline-flex min-h-11 max-w-full items-center gap-1.5 text-brand-graphite ${textSize}`}>
              <Phone aria-hidden="true" className="shrink-0 text-brand-bronze" size={16} />
              <span className="break-all">{phone.display}</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
