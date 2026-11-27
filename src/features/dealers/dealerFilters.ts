import { retailDealers, type RetailDealer } from "./dealerData";

function normalizeSearchText(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLocaleLowerCase("ru-RU").replaceAll("ё", "е");
}

export function findRetailDealers(query: string): readonly RetailDealer[] {
  const normalizedQuery = normalizeSearchText(query);

  if (!normalizedQuery) return retailDealers;

  return retailDealers.filter((dealer) => [
    dealer.location,
    dealer.name,
    dealer.address,
  ].some((value) => value !== null && normalizeSearchText(value).includes(normalizedQuery)));
}

export type RetailDealerGroup = {
  location: string;
  dealers: RetailDealer[];
};

export function groupRetailDealers(dealers: readonly RetailDealer[]): RetailDealerGroup[] {
  const groups = new Map<string, RetailDealer[]>();

  for (const dealer of dealers) {
    const group = groups.get(dealer.location);
    if (group) {
      group.push(dealer);
    } else {
      groups.set(dealer.location, [dealer]);
    }
  }

  return Array.from(groups, ([location, groupedDealers]) => ({
    location,
    dealers: groupedDealers,
  }));
}
