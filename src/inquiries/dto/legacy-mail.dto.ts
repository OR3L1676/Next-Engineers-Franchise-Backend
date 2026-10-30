import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import {
  COUNTRY_CODE,
  OPTIONAL_PERSON_NAME,
  PHONE,
  SAFE_TEXT,
  SLUG,
} from '../../common/validation';

// POST /api/mail: the contact form of frontends released before the inquiries
// API. Stored and routed as a 'contact' inquiry. Can be removed once every
// deployed frontend uses POST /api/inquiries/contact.
export class LegacyMailDto {
  @IsOptional()
  @IsString()
  @MaxLength(60)
  @Matches(OPTIONAL_PERSON_NAME, { message: 'invalid_name' })
  firstName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  @Matches(OPTIONAL_PERSON_NAME, { message: 'invalid_name' })
  lastName?: string;

  @IsString()
  @Matches(PHONE, { message: 'invalid_phone' })
  phone: string;

  @IsEmail({}, { message: 'invalid_email' })
  @MaxLength(254)
  email: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  @Matches(SAFE_TEXT, { message: 'invalid_text' })
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  @Matches(SAFE_TEXT, { message: 'invalid_text' })
  message?: string;

  @IsOptional()
  @Matches(COUNTRY_CODE, { message: 'invalid_country' })
  country?: string;

  @IsOptional()
  @Matches(SLUG, { message: 'invalid_franchise' })
  franchise?: string;
}
