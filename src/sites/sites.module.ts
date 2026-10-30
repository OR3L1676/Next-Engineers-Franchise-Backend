import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Country } from './entities/country.entity';
import { Franchise } from './entities/franchise.entity';
import { FranchiseLocation } from './entities/franchise-location.entity';
import { FranchiseOffering } from './entities/franchise-offering.entity';
import { FranchiseOfferingGroup } from './entities/franchise-offering-group.entity';
import { GalleryItem } from './entities/gallery-item.entity';
import { Partner } from './entities/partner.entity';
import { SiteEvent } from './entities/site-event.entity';
import { SiteText } from './entities/site-text.entity';
import { Stat } from './entities/stat.entity';
import { TeamMember } from './entities/team-member.entity';
import { Testimonial } from './entities/testimonial.entity';
import { SiteSectionsService } from './site-sections.service';
import { SitesController } from './sites.controller';
import { SitesService } from './sites.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Country,
      Franchise,
      FranchiseLocation,
      FranchiseOffering,
      FranchiseOfferingGroup,
      TeamMember,
      SiteEvent,
      Testimonial,
      GalleryItem,
      Partner,
      SiteText,
      Stat,
    ]),
  ],
  controllers: [SitesController],
  providers: [SitesService, SiteSectionsService],
  exports: [SitesService],
})
export class SitesModule {}
