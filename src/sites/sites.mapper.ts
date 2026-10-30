import { localize } from '../common/types/localized';
import type {
  CountryDto,
  CountrySummaryDto,
  EventDto,
  FranchiseDto,
  FranchiseSummaryDto,
  GalleryItemDto,
  LocationDto,
  OfferingDto,
  OfferingGroupDto,
  PartnerDto,
  SiteVariables,
  StatDto,
  TeamMemberDto,
  TestimonialDto,
} from './dto/site.dto';
import type { Country } from './entities/country.entity';
import type { Franchise } from './entities/franchise.entity';
import type { FranchiseLocation } from './entities/franchise-location.entity';
import type { FranchiseOffering } from './entities/franchise-offering.entity';
import type { FranchiseOfferingGroup } from './entities/franchise-offering-group.entity';
import type { GalleryItem } from './entities/gallery-item.entity';
import type { Partner } from './entities/partner.entity';
import type { SiteEvent } from './entities/site-event.entity';
import type { Stat } from './entities/stat.entity';
import type { TeamMember } from './entities/team-member.entity';
import type { Testimonial } from './entities/testimonial.entity';

const BRAND = 'Next Engineers';

// Every field is listed explicitly on purpose: never spread an entity here.

const bySortOrder = <T extends { sortOrder: number }>(a: T, b: T) =>
  a.sortOrder - b.sortOrder;

export const toCountrySummaryDto = (country: Country): CountrySummaryDto => ({
  code: country.code,
  name: country.name,
  defaultLanguage: country.defaultLanguage,
  languages: country.languages,
  latitude: country.latitude,
  longitude: country.longitude,
});

export const toCountryDto = (country: Country): CountryDto => ({
  ...toCountrySummaryDto(country),
  contactEmail: country.contactEmail,
  phone: country.phone,
  socials: country.socials,
  heroVideoUrl: country.heroVideoUrl,
  heroImageUrl: country.heroImageUrl,
});

const offeredKeys = (
  franchise: Franchise,
  type: FranchiseOffering['type'],
): string[] =>
  (franchise.offerings ?? [])
    .filter((offering) => offering.isActive && offering.type === type)
    .sort(bySortOrder)
    .map((offering) => offering.itemKey);

export const toFranchiseSummaryDto = (
  franchise: Franchise,
): FranchiseSummaryDto => ({
  slug: franchise.slug,
  city: franchise.city,
  areas: franchise.areas,
  latitude: franchise.latitude,
  longitude: franchise.longitude,
  programs: offeredKeys(franchise, 'program'),
  workshops: offeredKeys(franchise, 'workshop'),
  isExample: franchise.isExample,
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
  socials: franchise.socials,
  heroVideoUrl: franchise.heroVideoUrl,
  heroImageUrl: franchise.heroImageUrl,
});

export const toLocationDto = (location: FranchiseLocation): LocationDto => ({
  id: location.id,
  name: location.name,
  kind: location.kind,
  address: location.address,
  latitude: location.latitude,
  longitude: location.longitude,
});

const toOfferingGroupDto = (
  group: FranchiseOfferingGroup,
): OfferingGroupDto => ({
  id: group.id,
  locationId: group.location?.id ?? null,
  ageRange: group.ageRange,
  schedule: group.schedule,
});

export const toOfferingDto = (offering: FranchiseOffering): OfferingDto => ({
  itemKey: offering.itemKey,
  registrationOpen: offering.registrationOpen,
  groups: (offering.groups ?? [])
    .filter((group) => group.isActive)
    .sort(bySortOrder)
    .map(toOfferingGroupDto),
});

export const toTeamMemberDto = (member: TeamMember): TeamMemberDto => ({
  id: member.id,
  name: member.name,
  role: member.role,
  bio: member.bio,
  photoUrl: member.photoUrl,
  isLead: member.isLead,
  isExample: member.isExample,
});

export const toEventDto = (event: SiteEvent): EventDto => ({
  id: event.id,
  kind: event.kind,
  title: event.title,
  description: event.description,
  startsAt: event.startsAt.toISOString(),
  endsAt: event.endsAt?.toISOString() ?? null,
  locationId: event.locationId,
  address: event.address,
  imageUrl: event.imageUrl,
  itemKey: event.itemKey,
  isExample: event.isExample,
});

export const toTestimonialDto = (testimonial: Testimonial): TestimonialDto => ({
  id: testimonial.id,
  authorName: testimonial.authorName,
  authorDetail: testimonial.authorDetail,
  quote: testimonial.quote,
  photoUrl: testimonial.photoUrl,
  rating: testimonial.rating,
  isExample: testimonial.isExample,
});

export const toGalleryItemDto = (item: GalleryItem): GalleryItemDto => ({
  id: item.id,
  imageUrl: item.imageUrl,
  caption: item.caption,
  isExample: item.isExample,
});

export const toPartnerDto = (partner: Partner): PartnerDto => ({
  id: partner.id,
  name: partner.name,
  kind: partner.kind,
  logoUrl: partner.logoUrl,
  websiteUrl: partner.websiteUrl,
  isExample: partner.isExample,
});

export const toStatDto = (stat: Stat): StatDto => ({
  id: stat.id,
  value: stat.value,
  label: stat.label,
  isExample: stat.isExample,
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
