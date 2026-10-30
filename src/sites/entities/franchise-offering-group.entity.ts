import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import type { LocalizedText } from '../../common/types/localized';
import { FranchiseLocation } from './franchise-location.entity';
import { FranchiseOffering } from './franchise-offering.entity';

// One group of a program at a franchise: where, when and for which ages.
// Parents choose a group when registering.
@Entity('franchise_offering_groups')
export class FranchiseOfferingGroup {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => FranchiseOffering, (offering) => offering.groups, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'offering_id' })
  offering: Relation<FranchiseOffering>;

  @ManyToOne(() => FranchiseLocation, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'location_id' })
  location: Relation<FranchiseLocation> | null;

  // e.g. '4-6'
  @Column({ name: 'age_range', type: 'varchar', length: 20, nullable: true })
  ageRange: string | null;

  // e.g. { ro: 'Luni, 17:00–18:00', en: 'Monday, 17:00–18:00' }
  @Column({ type: 'jsonb', nullable: true })
  schedule: LocalizedText | null;

  @Column({ name: 'sort_order', default: 0 })
  sortOrder: number;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;
}
