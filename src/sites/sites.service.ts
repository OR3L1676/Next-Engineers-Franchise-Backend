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

const activeFranchises = (country: Country) =>
  country.franchises
    .filter((franchise) => franchise.isActive)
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

@Injectable()
export class SitesService {
  constructor(
    @InjectRepository(Country)
    private readonly countries: Repository<Country>,
    @InjectRepository(Franchise)
    private readonly franchises: Repository<Franchise>,
  ) {}

  // Who receives a contact-form submission sent from this site (HQ is added by
  // MailService). A franchise without any emails falls back to its country.
  // Unknown or inactive sites get none, so only HQ receives the lead.
  async getContactRecipients(
    countryCode?: string,
    franchiseSlug?: string,
  ): Promise<string[]> {
    if (!countryCode) return [];

    const country = await this.countries.findOne({
      where: { code: countryCode.toLowerCase(), isActive: true },
    });
    if (!country) return [];
    const countryEmails = siteEmails(country);
    if (!franchiseSlug) return countryEmails;

    const franchise = await this.franchises.findOne({
      where: {
        slug: franchiseSlug.toLowerCase(),
        isActive: true,
        country: { id: country.id },
      },
    });
    const franchiseEmails = franchise ? siteEmails(franchise) : [];
    return franchiseEmails.length > 0 ? franchiseEmails : countryEmails;
  }

  async getGlobalSite(): Promise<GlobalSiteDto> {
    const countries = await this.countries.find({
      where: { isActive: true },
      relations: { franchises: true },
      order: { code: 'ASC' },
    });

    return {
      level: 'global',
      countries: countries.map((country) => ({
        ...toCountrySummaryDto(country),
        franchises: activeFranchises(country),
      })),
    };
  }

  async getCountrySite(countryCode: string): Promise<CountrySiteDto> {
    const country = await this.countries.findOne({
      where: { code: countryCode.toLowerCase(), isActive: true },
      relations: { franchises: true },
    });
    if (!country) throw new NotFoundException('Country not found');

    return {
      level: 'country',
      country: toCountryDto(country),
      franchises: activeFranchises(country),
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
      },
      relations: {
        country: true,
        locations: true,
        offerings: { location: true },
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
      variables: toFranchiseVariables(franchise, country),
    };
  }
}
