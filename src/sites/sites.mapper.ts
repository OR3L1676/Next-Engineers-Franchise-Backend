import { localize } from '../common/types/localized';
import type {
  CountryDto,
  CountrySummaryDto,
  FranchiseDto,
  FranchiseSummaryDto,
  LocationDto,
  OfferingDto,
  SiteVariables,
} from './dto/site.dto';
import type { Country } from './entities/country.entity';
import type { Franchise } from './entities/franchise.entity';
import type { FranchiseLocation } from './entities/franchise-location.entity';
import type { FranchiseOffering } from './entities/franchise-offering.entity';

const BRAND = 'Next Engineers';

// Every field is listed explicitly on purpose: never spread an entity here.

export const toCountrySummaryDto = (country: Country): CountrySummaryDto => ({
  code: country.code,
  name: country.name,
  defaultLanguage: country.defaultLanguage,
  languages: country.languages,
});

export const toCountryDto = (country: Country): CountryDto => ({
  ...toCountrySummaryDto(country),
  contactEmail: country.contactEmail,
  phone: country.phone,
  socials: country.socials,
});

export const toFranchiseSummaryDto = (
  franchise: Franchise,
): FranchiseSummaryDto => ({
  slug: franchise.slug,
  city: franchise.city,
  areas: franchise.areas,
});

export const toFranchiseDto = (
  franchise: Franchise,
  country: Country,
): FranchiseDto => ({
  ...toFranchiseSummaryDto(franchise),
  defaultLanguage: franchise.defaultLanguage ?? country.defaultLanguage,
  languages: franchise.languages ?? country.languages,
  contactEmail: franchise.contactEmail,
  phone: franchise.phone,
  whatsapp: franchise.whatsapp,
  calendlyUrl: franchise.calendlyUrl,
  address: franchise.address,
  latitude: franchise.latitude,
  longitude: franchise.longitude,
  socials: franchise.socials,
  heroVideoUrl: franchise.heroVideoUrl,
  heroImageUrl: franchise.heroImageUrl,
  stats: franchise.stats,
});

export const toLocationDto = (location: FranchiseLocation): LocationDto => ({
  id: location.id,
  name: location.name,
  kind: location.kind,
  address: location.address,
  latitude: location.latitude,
  longitude: location.longitude,
});

export const toOfferingDto = (offering: FranchiseOffering): OfferingDto => ({
  itemKey: offering.itemKey,
  ageRange: offering.ageRange,
  schedule: offering.schedule,
  locationId: offering.location?.id ?? null,
  registrationOpen: offering.registrationOpen,
});

// On a country site there is no city, so {{city}} shows the country name
export const toCountryVariables = (
  country: Country,
): Record<string, SiteVariables> =>
  Object.fromEntries(
    country.languages.map((lang) => {
      const countryName =
        localize(country.name, lang, country.defaultLanguage) ?? '';
      return [
        lang,
        {
          city: countryName,
          areas: countryName,
          franchiseName: `${BRAND} ${countryName}`,
          country: countryName,
          email: country.contactEmail ?? '',
          phone: country.phone ?? '',
        },
      ];
    }),
  );

export const toFranchiseVariables = (
  franchise: Franchise,
  country: Country,
): Record<string, SiteVariables> => {
  const { defaultLanguage, languages } = toFranchiseDto(franchise, country);

  return Object.fromEntries(
    languages.map((lang) => {
      const city = localize(franchise.city, lang, defaultLanguage) ?? '';
      const areas = localize(franchise.areas, lang, defaultLanguage) ?? [];
      return [
        lang,
        {
          city,
          areas: areas.length > 0 ? areas.join(', ') : city,
          franchiseName: `${BRAND} ${city}`,
          country: localize(country.name, lang, country.defaultLanguage) ?? '',
          email: franchise.contactEmail ?? country.contactEmail ?? '',
          phone: franchise.phone ?? country.phone ?? '',
        },
      ];
    }),
  );
};
