export type PhoneLabel = "телефон" | "мобильный" | "факс";

export type ParsedPhone = {
  display: string;
  href: string | null;
  label: PhoneLabel | null;
  isValid: boolean;
};

const labelPattern = /^(телефон|тел\.?|мобильный|моб\.?|факс\.?)\s*:?\s*/i;
const fullNumberPattern = /^(?:\+7|8)[\d\s().\-–—]*$/;
const areaCodePattern = /^\(\d{3,5}\)\s*\d[\d\s.\-–—]*$/;
const parenthesizedCodePattern = /^(?:\+7|8)[\s.\-–—]*\(\d{3,5}\)[\d\s.\-–—]*$/;

function phoneHref(numberText: string): string | null {
  const digits = numberText.replace(/\D/g, "");

  if (areaCodePattern.test(numberText) && digits.length === 10) {
    return `tel:+7${digits}`;
  }

  if (!fullNumberPattern.test(numberText) || digits.length !== 11) return null;
  if (numberText.includes("(") || numberText.includes(")")) {
    if (!parenthesizedCodePattern.test(numberText)) return null;
  }

  if (numberText.startsWith("+7") || numberText.startsWith("8")) {
    return `tel:+7${digits.slice(1)}`;
  }

  return null;
}

export function parsePhoneNumbers(phoneText: string | null | undefined): ParsedPhone[] {
  if (!phoneText?.trim()) return [];

  return phoneText.split(/[,;]/).flatMap((part) => {
    const display = part.trim();
    if (!display) return [];

    const labelMatch = display.match(labelPattern);
    const labelText = labelMatch?.[1].toLocaleLowerCase("ru-RU") ?? "";
    const label: PhoneLabel | null = labelText.startsWith("моб")
      ? "мобильный"
      : labelText.startsWith("факс")
        ? "факс"
        : labelText ? "телефон" : null;
    const numberText = labelMatch ? display.slice(labelMatch[0].length).trim() : display;
    const href = phoneHref(numberText);

    return [{ display, href, label, isValid: href !== null }];
  });
}
