import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import type { LocalizedText } from '../../common/types/localized';
import { Franchise } from './franchise.entity';

export const LOCATION_KINDS = [
  'own_center',
  'school',
  'kindergarten',
  'community_center',
  'other',
] as const;

export type LocationKind = (typeof LOCATION_KINDS)[number];

// A place where the franchise runs classes
@Entity('franchise_locations')
export class FranchiseLocation {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Franchise, (franchise) => franchise.locations, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'franchise_id' })
  franchise: Relation<Franchise>;

  @Column({ type: 'jsonb' })
  name: LocalizedText;

  @Column({ type: 'varchar', length: 30 })
  kind: LocationKind;

  @Column({ type: 'varchar' })
  address: string;

  @Column({ type: 'double precision', nullable: true })
  latitude: number | null;

  @Column({ type: 'double precision', nullable: true })
  longitude: number | null;

  @Column({ name: 'sort_order', default: 0 })
  sortOrder: number;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;
}
