import {
  Equals,
  IsDateString,
  IsEmail,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  COUNTRY_CODE,
  OPTIONAL_PERSON_NAME,
  PERSON_NAME,
  PHONE,
  SAFE_TEXT,
  SLUG,
} from '../../common/validation';

// Request bodies of POST /api/inquiries/*. Error messages are codes; the
// frontend validates the same rules first and shows translated messages.

// Fields every form shares
export abstract class BaseInquiryDto {
  @IsString()
  @MaxLength(60)
  @Matches(PERSON_NAME, { message: 'invalid_name' })
  firstName: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  @Matches(OPTIONAL_PERSON_NAME, { message: 'invalid_name' })
  lastName?: string;

  @IsEmail({}, { message: 'invalid_email' })
  @MaxLength(254)
  email: string;

  @IsString()
  @Matches(PHONE, { message: 'invalid_phone' })
  phone: string;

  // The site the form was sent from (both empty = the global site)
  @IsOptional()
  @Matches(COUNTRY_CODE, { message: 'invalid_country' })
  country?: string;

  @IsOptional()
  @Matches(SLUG, { message: 'invalid_franchise' })
  franchise?: string;

  // The visitor's language on the site
  @IsOptional()
  @Matches(/^[a-z]{2}$/, { message: 'invalid_language' })
  language?: string;
}

const optionalText = (max: number) => [
  IsOptional(),
  IsString(),
  MaxLength(max),
  Matches(SAFE_TEXT, { message: 'invalid_text' }),
];

const requiredText = (max: number) => [
  IsString(),
  MaxLength(max),
  Matches(/\S/, { message: 'required' }),
  Matches(SAFE_TEXT, { message: 'invalid_text' }),
];

// Applies several property decorators at once
const all =
  (...decorators: PropertyDecorator[]): PropertyDecorator =>
  (target, key) =>
    decorators.forEach((decorator) => decorator(target, key));

const CONSENT = Equals(true, { message: 'consent_required' });

export class ContactInquiryDto extends BaseInquiryDto {
  @all(...optionalText(100))
  address?: string;

  @all(...optionalText(1000))
  message?: string;
}

// "Register" (program) / "Book" (workshop) on a franchise site
export class RegistrationInquiryDto extends BaseInquiryDto {
  @IsIn(['program', 'workshop'])
  kind: 'program' | 'workshop';

  @Matches(/^[a-zA-Z0-9]{1,60}$/, { message: 'invalid_item' })
  itemKey: string;

  // The chosen group (programs with groups)
  @IsOptional()
  @IsInt()
  groupId?: number;

  // Workshops: the preferred date (YYYY-MM-DD)
  @IsOptional()
  @IsDateString({ strict: true }, { message: 'invalid_date' })
  preferredDate?: string;

  @IsString()
  @MaxLength(60)
  @Matches(PERSON_NAME, { message: 'invalid_name' })
  participantName: string;

  @IsInt()
  @Min(1)
  @Max(120)
  participantAge: number;

  @all(...optionalText(100))
  heardFrom?: string;

  @all(...optionalText(1000))
  notes?: string;

  @CONSENT
  consent: boolean;
}

// "Become a franchisee" (global and country sites)
export class FranchiseInquiryDto extends BaseInquiryDto {
  @all(...requiredText(80))
  countryOfInterest: string;

  @all(...requiredText(80))
  cityOfInterest: string;

  @all(...optionalText(1000))
  background?: string;

  @all(...optionalText(1000))
  message?: string;

  @CONSENT
  consent: boolean;
}

export const INSTITUTION_TYPES = [
  'school',
  'kindergarten',
  'municipality',
  'other',
] as const;

// "For schools, kindergartens & municipalities" (country sites)
export class InstitutionInquiryDto extends BaseInquiryDto {
  @all(...requiredText(160))
  institutionName: string;

  @IsIn(INSTITUTION_TYPES)
  institutionType: (typeof INSTITUTION_TYPES)[number];

  @all(...optionalText(80))
  contactRole?: string;

  @all(...requiredText(80))
  city: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100000)
  childrenCount?: number;

  @all(...optionalText(1000))
  message?: string;

  @CONSENT
  consent: boolean;
}
