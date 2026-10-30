import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MailModule } from '../mail/mail.module';
import { SitesModule } from '../sites/sites.module';
import { Inquiry } from './entities/inquiry.entity';
import {
  InquiriesController,
  LegacyMailController,
} from './inquiries.controller';
import { InquiriesService } from './inquiries.service';

@Module({
  imports: [TypeOrmModule.forFeature([Inquiry]), MailModule, SitesModule],
  controllers: [InquiriesController, LegacyMailController],
  providers: [InquiriesService],
})
export class InquiriesModule {}
