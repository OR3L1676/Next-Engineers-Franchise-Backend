import {
  Column,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Country } from './country.entity';
import { Franchise } from './franchise.entity';

// Every section row (team member, event, testimonial…) belongs to exactly one
// country OR one franchise. Concrete entities add @Check(SITE_OWNER_CHECK).
export const SITE_OWNER_CHECK =
  'num_nonnulls("country_id", "franchise_id") = 1';

export abstract class SiteOwnedRow {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Country, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'country_id' })
  country: Relation<Country> | null;

  @Column({ name: 'country_id', type: 'int', nullable: true })
  countryId: number | null;

  @ManyToOne(() => Franchise, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'franchise_id' })
  franchise: Relation<Franchise> | null;

  @Column({ name: 'franchise_id', type: 'int', nullable: true })
  franchiseId: number | null;

  // Example content for development; hidden unless SHOW_EXAMPLE_DATA=true
  @Column({ name: 'is_example', default: false })
  isExample: boolean;

  @Column({ name: 'sort_order', default: 0 })
  sortOrder: number;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;
}
