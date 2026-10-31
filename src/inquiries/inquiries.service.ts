import {
  BadRequestException,
  Injectable,
  Logger,
  type OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { isProduction } from '../common/environment';
import { localize } from '../common/types/localized';
import { MailService } from '../mail/mail.service';
import { SitesService, type ResolvedSite } from '../sites/sites.service';
import type {
  BaseInquiryDto,
  ContactInquiryDto,
  FranchiseInquiryDto,
  InstitutionInquiryDto,
  RegistrationInquiryDto,
} from './dto/inquiry.dto';
import { Inquiry, type InquiryType } from './entities/inquiry.entity';
import { renderInquiryEmail, type EmailRow } from './inquiry-email';

// Personal data is kept this long, then deleted (stated in the privacy policy)
export const RETENTION_MONTHS = 24;

// Case-insensitive; keeps the first spelling of each address
const uniqueEmails = (emails: string[]) => {
  const seen = new Set<string>();
  return emails.filter((email) => {
    const key = email.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

// 'ro/brasov', 'ro' or 'global'
const siteLabel = ({ country, franchise }: ResolvedSite) =>
  franchise && country
    ? `${country.code}/${franchise.slug}`
    : (country?.code ?? 'global');

@Injectable()
export class InquiriesService implements OnModuleInit {
  private readonly logger = new Logger(InquiriesService.name);

  constructor(
    @InjectRepository(Inquiry)
    private readonly inquiries: Repository<Inquiry>,
    private readonly sites: SitesService,
    private readonly mail: MailService,
  ) {}

  // The backend sleeps on Render's free plan, so clean up on every start too
  onModuleInit() {
    this.deleteExpired().catch((error) =>
      this.logger.error('Could not delete expired inquiries', error),
    );
  }

  async deleteExpired() {
    await this.inquiries
      .createQueryBuilder()
      .delete()
      .where(`created_at < now() - interval '${RETENTION_MONTHS} months'`)
      .execute();
  }

  async submitContact(dto: ContactInquiryDto) {
    return this.submit('contact', dto, await this.resolve(dto), {
      address: dto.address,
      message: dto.message,
    });
  }

  async submitFranchise(dto: FranchiseInquiryDto) {
    return this.submit('franchise', dto, await this.resolve(dto), {
      countryOfInterest: dto.countryOfInterest,
      cityOfInterest: dto.cityOfInterest,
      background: dto.background,
      message: dto.message,
    });
  }

  async submitInstitution(dto: InstitutionInquiryDto) {
    return this.submit('institution', dto, await this.resolve(dto), {
      institutionName: dto.institutionName,
      institutionType: dto.institutionType,
      contactRole: dto.contactRole,
      city: dto.city,
      childrenCount: dto.childrenCount,
      message: dto.message,
    });
  }

  // Only on franchise sites, for an offered program/workshop that's open
  async submitRegistration(dto: RegistrationInquiryDto) {
    const site = await this.resolve(dto);
    if (!site.franchise) throw new BadRequestException('franchise_required');

    const offering = site.franchise.offerings.find(
      (item) =>
        item.isActive && item.type === dto.kind && item.itemKey === dto.itemKey,
    );
    if (!offering?.registrationOpen) {
      throw new BadRequestException('registration_closed');
    }

    const groups = offering.groups.filter((group) => group.isActive);
    const group = groups.find((item) => item.id === dto.groupId);
    if (dto.groupId !== undefined && !group) {
      throw new BadRequestException('invalid_group');
    }
    if (dto.kind === 'program' && groups.length > 0 && !group) {
      throw new BadRequestException('group_required');
    }

    return this.submit('registration', dto, site, {
      kind: dto.kind,
      itemKey: dto.itemKey,
      groupId: group?.id,
      // Saved as text so the inquiry still reads well if the group changes
      group: group?.schedule
        ? localize(group.schedule, 'en', site.franchise.defaultLanguage ?? 'en')
        : undefined,
      preferredDate: dto.preferredDate,
      participantName: dto.participantName,
      participantAge: dto.participantAge,
      heardFrom: dto.heardFrom,
      notes: dto.notes,
    });
  }

  private resolve(dto: BaseInquiryDto) {
    return this.sites.resolveSite(dto.country, dto.franchise);
  }

  // Store first (so the lead is never lost), then email the site + HQ
  private async submit(
    type: InquiryType,
    dto: BaseInquiryDto,
    site: ResolvedSite,
    details: Record<string, unknown>,
  ) {
    const filledDetails = Object.fromEntries(
      Object.entries(details).filter(([, value]) => value !== undefined),
    );

    await this.inquiries.save(
      this.inquiries.create({
        type,
        country: site.country,
        franchise: site.franchise,
        firstName: dto.firstName.trim(),
        lastName: dto.lastName?.trim() || null,
        email: dto.email.trim().toLowerCase(),
        phone: dto.phone.trim(),
        language: dto.language ?? null,
        details: filledDetails,
      }),
    );
    await this.deleteExpired();

    // Outside production only the HQ inboxes of this environment (GMAIL_TO_USER*)
    // are emailed: the dev database holds real franchise addresses. The email
    // lists who production would have sent it to.
    const siteRecipients = this.sites.recipientsFor(site);
    const production = isProduction();
    const recipients = uniqueEmails([
      ...(production ? siteRecipients : []),
      ...this.mail.hqRecipients(),
    ]);
    const rows: EmailRow[] = [
      ['Name', [dto.firstName, dto.lastName].filter(Boolean).join(' ')],
      ['Email', dto.email],
      ['Phone', dto.phone],
      ['Language', dto.language],
      ...Object.entries(filledDetails).map(
        ([key, value]): EmailRow => [EMAIL_LABELS[key] ?? key, String(value)],
      ),
    ];
    if (!production) {
      rows.unshift([
        'In production also to',
        siteRecipients.join(', ') || '(HQ only)',
      ]);
    }
    const { subject, html } = renderInquiryEmail({
      type,
      site: siteLabel(site),
      rows,
    });

    try {
      await this.mail.sendToEach(
        recipients,
        production ? subject : `[DEV] ${subject}`,
        html,
      );
    } catch (error) {
      // Already stored; the admin panel will show it even if email failed
      this.logger.error(`Could not email ${type} inquiry`, error);
    }

    return { success: true };
  }
}

const EMAIL_LABELS: Record<string, string> = {
  address: 'Address',
  message: 'Message',
  countryOfInterest: 'Country of interest',
  cityOfInterest: 'City of interest',
  background: 'Background',
  institutionName: 'Institution',
  institutionType: 'Institution type',
  contactRole: 'Contact role',
  city: 'City',
  childrenCount: 'Number of children',
  kind: 'Type',
  itemKey: 'Program / workshop',
  groupId: 'Group id',
  group: 'Group',
  preferredDate: 'Preferred date',
  participantName: 'Participant',
  participantAge: 'Age',
  heardFrom: 'Heard about us from',
  notes: 'Notes',
};
