import { providers as records, coverageRecords } from './data/providers';
import { communities } from './data/regions';
import type { Fare as DataFare, Provider as DataProvider } from './data/model';
export * from './data/model';
export { coverageRecords, regionalContacts, routes, providers as providerRecords } from './data/providers';
export { regions, communities } from './data/regions';

// Compatibility view used by the fare comparison and calculator screens.
export type Fare = DataFare;
export type Provider = DataProvider & { area: string[]; local: boolean };
export const providers: Provider[] = records.map(p => {
  const area = [...new Set(coverageRecords.filter(c=>c.providerId===p.id&&c.communityId).map(c=>communities.find(x=>x.id===c.communityId)?.name).filter((x):x is string=>!!x))];
  return { ...p, area, local: p.categories.includes('public-transit') };
});
export const cities = communities.filter(c=>c.kind==='city'||c.kind==='town').map(c=>c.name);
