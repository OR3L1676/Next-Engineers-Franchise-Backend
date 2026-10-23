import type {
  LocalizedList,
  LocalizedText,
  SocialLinks,
} from '../../common/types/localized';
import type { FranchiseStats } from '../entities/franchise.entity';
import type { LocationKind } from '../entities/franchise-location.entity';

// Public response shapes for /api/sites. Built only by sites.mapper.ts, so
// internal columns (e.g. Franchise.leadEmails) can never reach a response.

export type CountrySummaryDto = {
  code: string;
  name: LocalizedText;
  defaultLanguage: string;
  languages: string[];
};

export type CountryDto = CountrySummaryDto & {
  contactEmail: string | null;
  phone: string | null;
  socials: SocialLinks;
};

export type FranchiseSummaryDto = {
  slug: string;
  city: LocalizedText;
  areas: LocalizedList;
};

export type FranchiseDto = FranchiseSummaryDto & {
  defaultLanguage: string;
  languages: string[];
  publicEmail: string | null;
  phone: string | null;
  whatsapp: string | null;
  calendlyUrl: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  socials: SocialLinks;
  heroVideoUrl: string | null;
  heroImageUrl: string | null;
  stats: FranchiseStats;
};

export type LocationDto = {
  id: number;
  name: LocalizedText;
  kind: LocationKind;
  address: string;
  latitude: number | null;
  longitude: number | null;
};

export type OfferingDto = {
  itemKey: string;
  ageRange: string | null;
  schedule: LocalizedText | null;
  locationId: number | null;
  registrationOpen: boolean;
};

// Values for i18next interpolation in shared texts, per language:
// "Academia Next Engineers - {{city}}"
export type SiteVariables = {
  city: string;
  areas: string;
  franchiseName: string;
  country: string;
  email: string;
  phone: string;
};

export type GlobalSiteDto = {
  level: 'global';
  countries: (CountrySummaryDto & { franchises: FranchiseSummaryDto[] })[];
};

export type CountrySiteDto = {
  level: 'country';
  country: CountryDto;
  franchises: FranchiseSummaryDto[];
  variables: Record<string, SiteVariables>;
};

export type FranchiseSiteDto = {
  level: 'franchise';
  country: CountryDto;
  franchise: FranchiseDto;
  locations: LocationDto[];
  programs: OfferingDto[];
  workshops: OfferingDto[];
  variables: Record<string, SiteVariables>;
};
