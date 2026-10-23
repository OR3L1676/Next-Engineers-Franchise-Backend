import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import type { LocalizedText } from '../../common/types/localized';
import { Franchise } from './franchise.entity';
import { FranchiseLocation } from './franchise-location.entity';

export type OfferingType = 'program' | 'workshop';

// A program or workshop this franchise runs, with its local details
@Entity('franchise_offerings')
@Index(['franchise', 'type', 'itemKey'], { unique: true })
export class FranchiseOffering {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Franchise, (franchise) => franchise.offerings, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'franchise_id' })
  franchise: Relation<Franchise>;

  @Column({ type: 'varchar', length: 20 })
  type: OfferingType;

  // Key of the program/workshop in the site content, e.g. 'mamageniusLogo'
  @Column({ name: 'item_key', length: 60 })
  itemKey: string;

  // e.g. '4-6'
  @Column({ name: 'age_range', type: 'varchar', length: 20, nullable: true })
  ageRange: string | null;

  // e.g. { ro: 'Marți, 17:00', en: 'Tuesday, 17:00' }
  @Column({ type: 'jsonb', nullable: true })
  schedule: LocalizedText | null;

  @ManyToOne(() => FranchiseLocation, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'location_id' })
  location: Relation<FranchiseLocation> | null;

  @Column({ name: 'registration_open', default: true })
  registrationOpen: boolean;

  @Column({ name: 'sort_order', default: 0 })
  sortOrder: number;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;
}
