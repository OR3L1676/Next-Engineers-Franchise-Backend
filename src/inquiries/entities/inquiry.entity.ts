import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Country } from '../../sites/entities/country.entity';
import { Franchise } from '../../sites/entities/franchise.entity';

export const INQUIRY_TYPES = [
  'contact',
  'registration',
  'franchise',
  'institution',
] as const;
export type InquiryType = (typeof INQUIRY_TYPES)[number];

export const INQUIRY_STATUSES = ['new', 'contacted', 'closed'] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

// Every form submission from every site. Personal data: deleted automatically
// after RETENTION_MONTHS (see InquiriesService), as stated in the privacy policy.
@Entity('inquiries')
export class Inquiry {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 20 })
  type: InquiryType;

  // The site it was sent from (both null = global site). SET NULL keeps the
  // inquiry if a country/franchise is deleted.
  @ManyToOne(() => Country, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'country_id' })
  country: Relation<Country> | null;

  @ManyToOne(() => Franchise, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'franchise_id' })
  franchise: Relation<Franchise> | null;

  @Column({ name: 'first_name', type: 'varchar', length: 60 })
  firstName: string;

  @Column({ name: 'last_name', type: 'varchar', length: 60, nullable: true })
  lastName: string | null;

  @Column({ type: 'varchar', length: 254 })
  email: string;

  @Column({ type: 'varchar', length: 30 })
  phone: string;

  // The visitor's site language when sending
  @Column({ type: 'varchar', length: 10, nullable: true })
  language: string | null;

  // Form-specific answers (child, program, institution…)
  @Column({ type: 'jsonb', default: () => "'{}'" })
  details: Record<string, unknown>;

  // For the future admin panel
  @Column({ type: 'varchar', length: 20, default: 'new' })
  status: InquiryStatus;

  @Index()
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
