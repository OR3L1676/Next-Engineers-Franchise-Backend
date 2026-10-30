import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, MoreThanOrEqual, Repository } from 'typeorm';
import type { LocalizedText } from '../common/types/localized';
import type { SiteSectionsDto } from './dto/site.dto';
import { GalleryItem } from './entities/gallery-item.entity';
import { Partner } from './entities/partner.entity';
import { SiteEvent } from './entities/site-event.entity';
import { SiteText } from './entities/site-text.entity';
import { Stat } from './entities/stat.entity';
import { TeamMember } from './entities/team-member.entity';
import { Testimonial } from './entities/testimonial.entity';
import { exampleFilter } from './examples';
import {
  toEventDto,
  toGalleryItemDto,
  toPartnerDto,
  toStatDto,
  toTeamMemberDto,
  toTestimonialDto,
} from './sites.mapper';

// Sections belong to exactly one country or franchise
export type SectionsOwner = { countryId: number } | { franchiseId: number };

const ORDER = { sortOrder: 'ASC', id: 'ASC' } as const;

@Injectable()
export class SiteSectionsService {
  constructor(
    @InjectRepository(TeamMember)
    private readonly team: Repository<TeamMember>,
    @InjectRepository(SiteEvent)
    private readonly events: Repository<SiteEvent>,
    @InjectRepository(Testimonial)
    private readonly testimonials: Repository<Testimonial>,
    @InjectRepository(GalleryItem)
    private readonly gallery: Repository<GalleryItem>,
    @InjectRepository(Partner)
    private readonly partners: Repository<Partner>,
    @InjectRepository(SiteText)
    private readonly texts: Repository<SiteText>,
    @InjectRepository(Stat)
    private readonly stats: Repository<Stat>,
  ) {}

  async load(owner: SectionsOwner): Promise<SiteSectionsDto> {
    const where = { ...owner, isActive: true, ...exampleFilter() };

    // Upcoming = not finished yet (or, without an end date, starting today or later)
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [team, events, testimonials, gallery, partners, texts, stats] =
      await Promise.all([
        this.team.find({
          where,
          order: { isLead: 'DESC', ...ORDER },
        }),
        this.events.find({
          where: [
            { ...where, endsAt: MoreThanOrEqual(startOfToday) },
            {
              ...where,
              endsAt: IsNull(),
              startsAt: MoreThanOrEqual(startOfToday),
            },
          ],
          order: { startsAt: 'ASC', id: 'ASC' },
        }),
        this.testimonials.find({ where, order: ORDER }),
        this.gallery.find({ where, order: ORDER }),
        this.partners.find({ where, order: ORDER }),
        // Examples first, so a real text with the same key overwrites them
        this.texts.find({ where, order: { isExample: 'DESC', ...ORDER } }),
        this.stats.find({ where, order: ORDER }),
      ]);

    const textsByKey: Record<string, LocalizedText> = {};
    for (const text of texts) textsByKey[text.key] = text.text;

    return {
      texts: textsByKey,
      stats: stats.map(toStatDto),
      team: team.map(toTeamMemberDto),
      events: events.map(toEventDto),
      testimonials: testimonials.map(toTestimonialDto),
      gallery: gallery.map(toGalleryItemDto),
      partners: partners.map(toPartnerDto),
    };
  }
}
