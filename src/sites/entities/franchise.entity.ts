import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  type Relation,
} from 'typeorm';
import type {
  LocalizedList,
  LocalizedText,
  SocialLinks,
} from '../../common/types/localized';
import { Country } from './country.entity';
import { FranchiseLocation } from './franchise-location.entity';
import { FranchiseOffering } from './franchise-offering.entity';

// The old jsonb `stats` column is replaced by the `stats` table (Stat), which
// works for countries too; the column stays until the pending cleanup.
@Entity('franchises')
@Index(['country', 'slug'], { unique: true })
export class Franchise {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Country, (country) => country.franchises, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'country_id' })
  country: Relation<Country>;

  // Used in URLs (/ro/brasov)
  @Column({ length: 60 })
  slug: string;

  // Identity: the source of the {{city}} and {{areas}} text variables
  @Column({ type: 'jsonb' })
  city: LocalizedText;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  areas: LocalizedList;

  // Language settings; null means "same as the country"
  @Column({
    name: 'default_language',
    type: 'varchar',
    length: 10,
    nullable: true,
  })
  defaultLanguage: string | null;

  @Column({ type: 'text', array: true, nullable: true })
  languages: string[] | null;

  // Public contact details, shown on the site.
  // contactEmail is also the main recipient of the site's contact form.
  @Column({ name: 'contact_email', type: 'varchar', nullable: true })
  contactEmail: string | null;

  @Column({ type: 'varchar', nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', nullable: true })
  whatsapp: string | null;

  @Column({ name: 'calendly_url', type: 'varchar', nullable: true })
  calendlyUrl: string | null;

  @Column({ type: 'varchar', nullable: true })
  address: string | null;

  @Column({ type: 'double precision', nullable: true })
  latitude: number | null;

  @Column({ type: 'double precision', nullable: true })
  longitude: number | null;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  socials: SocialLinks;

  // INTERNAL: extra recipients of contact-form submissions (besides
  // contactEmail). Never return it publicly.
  @Column({
    name: 'additional_emails',
    type: 'text',
    array: true,
    default: () => "'{}'",
  })
  additionalEmails: string[];

  // Local media
  @Column({ name: 'hero_video_url', type: 'varchar', nullable: true })
  heroVideoUrl: string | null;

  @Column({ name: 'hero_image_url', type: 'varchar', nullable: true })
  heroImageUrl: string | null;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  // A whole example franchise (e.g. /ro/demo) for development; hidden, with
  // everything that belongs to it, unless SHOW_EXAMPLE_DATA=true
  @Column({ name: 'is_example', default: false })
  isExample: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => FranchiseLocation, (location) => location.franchise)
  locations: Relation<FranchiseLocation[]>;

  @OneToMany(() => FranchiseOffering, (offering) => offering.franchise)
  offerings: Relation<FranchiseOffering[]>;
}
