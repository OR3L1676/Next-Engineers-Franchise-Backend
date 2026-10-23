import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Country } from './entities/country.entity';
import { Franchise } from './entities/franchise.entity';
import { FranchiseLocation } from './entities/franchise-location.entity';
import { FranchiseOffering } from './entities/franchise-offering.entity';
import { SitesController } from './sites.controller';
import { SitesService } from './sites.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Country,
      Franchise,
      FranchiseLocation,
      FranchiseOffering,
    ]),
  ],
  controllers: [SitesController],
  providers: [SitesService],
  exports: [SitesService],
})
export class SitesModule {}
