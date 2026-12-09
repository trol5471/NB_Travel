export type CoverageStatus = 'confirmed' | 'nearby' | 'unverified';
export type Mode = 'Local bus' | 'Intercity bus' | 'Community transport' | 'On-demand' | 'Accessible transport' | 'Rail' | 'Ferry';
export type ServiceCategory = 'public-transit' | 'intercity-bus' | 'community-transport' | 'on-demand' | 'accessible-transport' | 'rail' | 'ferry';
export type Status = 'verified' | 'due' | 'outdated' | 'unknown';

export interface SourceRecord { label: string; url: string; verified: string; }
export interface Fare { id: string; label: string; amount: number | null; unit: string; category: 'adult' | 'student' | 'all'; validity: string; eligibility: string; source: string; verified: string; status: Status; }
export interface Provider {
  id: string; name: string; nameFr?: string; mode: Mode; categories: ServiceCategory[];
  description: string; descriptionFr: string; source: string; booking: string | null;
  bookingRequirement: string; bookingRequirementFr: string; accessibility: string;
  accessibilityFr: string; fares: Fare[]; fixedRoute: boolean; regionalDirectory?: boolean;
}
export interface Region { id: string; name: string; nameFr: string; commission: string; source: string; }
export interface Community { id: string; name: string; nameFr?: string; regionId: string; kind: 'city' | 'town' | 'village' | 'community' | 'area'; source: string; }
export interface CoverageRecord {
  providerId: string; regionId: string; communityId: string | null; status: CoverageStatus;
  note: string; noteFr: string; source: string; verified: string;
}
export interface RegionalContact { providerId: string; regionId: string; label?: string; phone: string; }
export interface Interchange { communityId: string; locationId: string; source: string; }
export interface Route { id: string; providerId: string; name: string; nameFr: string; communityIds: string[]; regionIds: string[]; stops: string[]; stopNote: string; stopNoteFr: string; status: CoverageStatus; source: string; verified: string; fareId?: string; interchanges?: Interchange[]; }

export const verificationThresholds = { dueAfterDays: 60, outdatedAfterDays: 90 };
export function verificationStatus(verified: string): Status {
  const age = Math.floor((Date.now() - new Date(`${verified}T00:00:00`).getTime()) / 86_400_000);
  if (!Number.isFinite(age) || age < 0) return 'unknown';
  if (age > verificationThresholds.outdatedAfterDays) return 'outdated';
  if (age >= verificationThresholds.dueAfterDays) return 'due';
  return 'verified';
}
