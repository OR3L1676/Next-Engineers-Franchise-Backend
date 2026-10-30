import { Body, Controller, Post } from '@nestjs/common';
import {
  ContactInquiryDto,
  FranchiseInquiryDto,
  InstitutionInquiryDto,
  RegistrationInquiryDto,
} from './dto/inquiry.dto';
import { LegacyMailDto } from './dto/legacy-mail.dto';
import { InquiriesService } from './inquiries.service';

// Every public form posts here. Each submission is stored and emailed to the
// sending site's recipients plus HQ.
@Controller('inquiries')
export class InquiriesController {
  constructor(private readonly inquiries: InquiriesService) {}

  @Post('contact')
  contact(@Body() dto: ContactInquiryDto) {
    return this.inquiries.submitContact(dto);
  }

  @Post('registration')
  registration(@Body() dto: RegistrationInquiryDto) {
    return this.inquiries.submitRegistration(dto);
  }

  @Post('franchise')
  franchise(@Body() dto: FranchiseInquiryDto) {
    return this.inquiries.submitFranchise(dto);
  }

  @Post('institution')
  institution(@Body() dto: InstitutionInquiryDto) {
    return this.inquiries.submitInstitution(dto);
  }
}

// The contact form of already-deployed frontends (POST /api/mail)
@Controller('mail')
export class LegacyMailController {
  constructor(private readonly inquiries: InquiriesService) {}

  @Post()
  create(@Body() dto: LegacyMailDto) {
    return this.inquiries.submitContact({
      ...dto,
      // Old forms could leave the first name empty
      firstName: dto.firstName?.trim() || '(not given)',
    });
  }
}
