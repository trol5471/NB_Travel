import type { Community, CoverageStatus, Fare, Provider, Route } from '../../data/model';
import { communities } from '../../data/regions';
import { coverageRecords, providers, routes } from '../../data/providers';

export type JourneyStatus = CoverageStatus;
export interface JourneyLeg { provider: Provider; route?: Route; fare: Fare | null; from: string; to: string; }
export interface JourneyOption { id: string; status: JourneyStatus; legs: JourneyLeg[]; note: string; noteFr: string; }

function fareFor(provider: Provider, route?: Route): Fare | null {
  if (route?.fareId) return provider.fares.find(fare => fare.id === route.fareId) ?? null;
  return provider.fares.find(fare => fare.unit === 'ride' && (fare.category === 'adult' || fare.category === 'all'))
    ?? provider.fares.find(fare => fare.amount === null)
    ?? null;
}

const routeCovers = (route: Route, from: string, to: string) =>
  route.communityIds.includes(from) && route.communityIds.includes(to);

/** Plans only from exact community records, published route records, and curated interchanges. */
export function findJourneys(from: Community, to: Community): JourneyOption[] {
  if (from.id === to.id) return [];
  const options: JourneyOption[] = [];
  const exactRouteProviderIds = new Set<string>();

  for (const route of routes.filter(item => routeCovers(item, from.id, to.id))) {
    const provider = providers.find(item => item.id === route.providerId);
    if (!provider) continue;
    exactRouteProviderIds.add(provider.id);
    options.push({
      id: route.id,
      status: route.status,
      legs: [{ provider, route, fare: fareFor(provider, route), from: from.name, to: to.name }],
      note: 'Both locations are listed on this documented route. The selected date’s schedule and availability still need provider confirmation.',
      noteFr: 'Les deux localités figurent sur ce trajet documenté. L’horaire et la disponibilité à la date choisie doivent être confirmés auprès du transporteur.',
    });
  }

  for (const provider of providers) {
    if (exactRouteProviderIds.has(provider.id)) continue;
    const fromCovered = coverageRecords.some(record => record.providerId === provider.id && record.communityId === from.id && record.status === 'confirmed');
    const toCovered = coverageRecords.some(record => record.providerId === provider.id && record.communityId === to.id && record.status === 'confirmed');
    if (fromCovered && toCovered) options.push({
      id: `coverage-${provider.id}`,
      status: 'nearby',
      legs: [{ provider, fare: fareFor(provider), from: from.name, to: to.name }],
      note: 'The provider lists both communities, but this catalog has no route or timetable confirming a trip between them.',
      noteFr: 'Le transporteur répertorie les deux localités, mais ce répertoire ne confirme aucun trajet ni horaire entre elles.',
    });
  }

  // A regional listing is shown only as an unverified lead. It never implies service at either address.
  const originRegion = from.regionId;
  const destinationRegion = to.regionId;
  for (const provider of providers) {
    if (options.some(option => option.legs.some(leg => leg.provider.id === provider.id))) continue;
    const listedRegions = new Set(coverageRecords.filter(record => record.providerId === provider.id && !record.communityId).map(record => record.regionId));
    if (listedRegions.has(originRegion) && listedRegions.has(destinationRegion)) options.push({
      id: `regional-${provider.id}-${originRegion}-${destinationRegion}`,
      status: 'unverified',
      legs: [{ provider, fare: fareFor(provider), from: from.name, to: to.name }],
      note: 'The organization is listed in both regions; pickup coverage and an end-to-end trip are unverified. Contact the provider before relying on this option.',
      noteFr: 'L’organisme est répertorié dans les deux régions; la prise en charge et le trajet complet ne sont pas vérifiés. Contactez le transporteur avant de compter sur cette option.',
    });
  }

  // Multi-provider journeys require the same explicitly documented transfer location on both routes.
  for (const first of routes) for (const second of routes) {
    if (first.providerId === second.providerId) continue;
    const firstProvider = providers.find(item => item.id === first.providerId);
    const secondProvider = providers.find(item => item.id === second.providerId);
    if (!firstProvider || !secondProvider) continue;
    for (const a of first.interchanges ?? []) for (const b of second.interchanges ?? []) {
      if (a.locationId !== b.locationId || a.communityId !== b.communityId) continue;
      if (!first.communityIds.includes(from.id) || !first.communityIds.includes(a.communityId) ||
          !second.communityIds.includes(a.communityId) || !second.communityIds.includes(to.id)) continue;
      const transfer = communities.find(item => item.id === a.communityId)?.name ?? a.communityId;
      options.push({
        id: `${first.id}-${second.id}-${a.locationId}`,
        status: 'nearby',
        legs: [
          { provider: firstProvider, route: first, fare: fareFor(firstProvider, first), from: from.name, to: transfer },
          { provider: secondProvider, route: second, fare: fareFor(secondProvider, second), from: transfer, to: to.name },
        ],
        note: 'A shared transfer location is documented, but connection timing and same-day operation are not verified.',
        noteFr: 'Un lieu de correspondance commun est documenté, mais les horaires de liaison et le service le même jour ne sont pas vérifiés.',
      });
    }
  }
  return options;
}
