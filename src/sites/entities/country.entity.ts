import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  type Relation,
} from 'typeorm';
import type { LocalizedText, SocialLinks } from '../../common/types/localized';
import { Franchise } from './franchise.entity';

@Entity('countries')
export class Country {
  @PrimaryGeneratedColumn()
  id: number;

  // ISO 3166-1 alpha-2, lowercase; used in URLs (/ro)
  @Column({ length: 2, unique: true })
  code: string;

  @Column({ type: 'jsonb' })
  name: LocalizedText;

  // Language code, which isn't always the country code (il → he)
  @Column({ name: 'default_language', length: 10 })
  defaultLanguage: string;

  // Languages offered in this country's language switcher
  @Column({ type: 'text', array: true })
  languages: string[];

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  // Public; also the main recipient of the country site's contact form
  @Column({ name: 'contact_email', type: 'varchar', nullable: true })
  contactEmail: string | null;

  // INTERNAL: extra recipients of contact-form submissions (besides
  // contactEmail). Never return it publicly.
  @Column({
    name: 'additional_emails',
    type: 'text',
    array: true,
    default: () => "'{}'",
  })
  additionalEmails: string[];

  @Column({ type: 'varchar', nullable: true })
  phone: string | null;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  socials: SocialLinks;

  // Map position of the country (centre), for the global map
  @Column({ type: 'double precision', nullable: true })
  latitude: number | null;

  @Column({ type: 'double precision', nullable: true })
  longitude: number | null;

  // Country home hero; falls back to the brand video when empty
  @Column({ name: 'hero_video_url', type: 'varchar', nullable: true })
  heroVideoUrl: string | null;

  @Column({ name: 'hero_image_url', type: 'varchar', nullable: true })
  heroImageUrl: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => Franchise, (franchise) => franchise.country)
  franchises: Relation<Franchise[]>;
}
