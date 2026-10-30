import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type {
  CountrySiteDto,
  FranchiseSiteDto,
  GlobalSiteDto,
} from './dto/site.dto';
import { Country } from './entities/country.entity';
import { Franchise } from './entities/franchise.entity';
import type { FranchiseOffering } from './entities/franchise-offering.entity';
import { exampleFilter, showExampleData } from './examples';
import { SiteSectionsService } from './site-sections.service';
import {
  toCountryDto,
  toCountrySummaryDto,
  toCountryVariables,
  toFranchiseDto,
  toFranchiseSummaryDto,
  toFranchiseVariables,
  toLocationDto,
  toOfferingDto,
} from './sites.mapper';

const visibleFranchises = (franchises: Franchise[]) =>
  franchises
    .filter((franchise) => franchise.isActive)
    .filter((franchise) => showExampleData() || !franchise.isExample)
    .sort((a, b) => a.slug.localeCompare(b.slug))
    .map(toFranchiseSummaryDto);

const offeringsOfType = (
  offerings: FranchiseOffering[],
  type: FranchiseOffering['type'],
) =>
  offerings
    .filter((offering) => offering.isActive && offering.type === type)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(toOfferingDto);

// contactEmail first, then the additional recipients
const siteEmails = (site: {
  contactEmail: string | null;
  additionalEmails: string[];
}) =>
  [site.contactEmail, ...site.additionalEmails].filter(
    (email): email is string => !!email?.trim(),
  );

// The site a form was sent from; both null = the global site
export type ResolvedSite = {
  country: Country | null;
  franchise: Franchise | null;
};

@Injectable()
export class SitesService {
  constructor(
    @InjectRepository(Country)
    private readonly countries: Repository<Country>,
    @InjectRepository(Franchise)
    private readonly franchises: Repository<Franchise>,
    private readonly sections: SiteSectionsService,
  ) {}

  // Unknown, inactive (or, in production, example) sites resolve to null, so
  // their forms are treated as global ones.
  async resolveSite(
    countryCode?: string,
    franchiseSlug?: string,
  ): Promise<ResolvedSite> {
    if (!countryCode) return { country: null, franchise: null };

    const country = await this.countries.findOne({
      where: { code: countryCode.toLowerCase(), isActive: true },
    });
    if (!country || !franchiseSlug) return { country, franchise: null };

    const franchise = await this.franchises.findOne({
      where: {
        slug: franchiseSlug.toLowerCase(),
        isActive: true,
        country: { id: country.id },
        ...exampleFilter(),
      },
      relations: { offerings: { groups: true } },
    });
    return { country, franchise };
  }

  // The site's own form recipients (HQ is added by InquiriesService):
  // contactEmail + additionalEmails; a franchise without any falls back to its country
  recipientsFor({ country, franchise }: ResolvedSite): string[] {
    const franchiseEmails = franchise ? siteEmails(franchise) : [];
    if (franchiseEmails.length > 0) return franchiseEmails;
    return country ? siteEmails(country) : [];
  }

  async getGlobalSite(): Promise<GlobalSiteDto> {
    const countries = await this.countries.find({
      where: { isActive: true },
      relations: { franchises: { offerings: true } },
      order: { code: 'ASC' },
    });

    return {
      level: 'global',
      countries: countries.map((country) => ({
        ...toCountrySummaryDto(country),
        franchises: visibleFranchises(country.franchises),
      })),
    };
  }

  async getCountrySite(countryCode: string): Promise<CountrySiteDto> {
    const country = await this.countries.findOne({
      where: { code: countryCode.toLowerCase(), isActive: true },
      relations: { franchises: { offerings: true } },
    });
    if (!country) throw new NotFoundException('Country not found');

    return {
      level: 'country',
      country: toCountryDto(country),
      franchises: visibleFranchises(country.franchises),
      sections: await this.sections.load({ countryId: country.id }),
      variables: toCountryVariables(country),
    };
  }

  async getFranchiseSite(
    countryCode: string,
    slug: string,
  ): Promise<FranchiseSiteDto> {
    const franchise = await this.franchises.findOne({
      where: {
        slug: slug.toLowerCase(),
        isActive: true,
        country: { code: countryCode.toLowerCase(), isActive: true },
        ...exampleFilter(),
      },
      relations: {
        country: true,
        locations: true,
        offerings: { groups: { location: true } },
      },
    });
    if (!franchise) throw new NotFoundException('Franchise not found');

    const { country } = franchise;

    return {
      level: 'franchise',
      country: toCountryDto(country),
      franchise: toFranchiseDto(franchise, country),
      locations: franchise.locations
        .filter((location) => location.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map(toLocationDto),
      programs: offeringsOfType(franchise.offerings, 'program'),
      workshops: offeringsOfType(franchise.offerings, 'workshop'),
      sections: await this.sections.load({ franchiseId: franchise.id }),
      variables: toFranchiseVariables(franchise, country),
    };
  }
}
