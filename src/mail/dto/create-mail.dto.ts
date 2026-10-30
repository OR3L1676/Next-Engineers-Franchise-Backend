import {
  IsString,
  IsEmail,
  Matches,
  MaxLength,
  IsOptional,
} from 'class-validator';

export class CreateMailDto {
  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Matches(/^[a-zA-Z\u0590-\u05FF\s]*$/, { message: 'אינו שם פרטי תקין!' })
  firstName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Matches(/^[a-zA-Z\u0590-\u05FF\s]*$/, { message: 'אינו שם משפחה תקין!' })
  lastName?: string;

  @IsString()
  @Matches(/^[0-9]{10}$/, { message: 'אינו מספר טלפון תקין!' })
  phone: string;

  @IsEmail({}, { message: 'אינה כתובת מייל תקינה!' })
  email: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  @Matches(/^[a-zA-Z0-9\u0590-\u05FF\s.,!?"'()-]*$/, {
    message: 'אינה כתובת תקינה!',
  })
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  @Matches(/^[a-zA-Z0-9\u0590-\u05FF\s.,!?"'()-]*$/, {
    message: 'אינה הודעה תקינה!',
  })
  message?: string;

  // The site the form was sent from; decides who receives it. Both missing =
  // the global site (HQ only).
  @IsOptional()
  @IsString()
  @Matches(/^[a-zA-Z]{2}$/, { message: 'Invalid country code' })
  country?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[a-zA-Z0-9-]{1,60}$/, { message: 'Invalid franchise slug' })
  franchise?: string;
}
