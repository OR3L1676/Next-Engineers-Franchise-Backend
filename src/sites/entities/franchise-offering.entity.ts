import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Franchise } from './franchise.entity';
import { FranchiseOfferingGroup } from './franchise-offering-group.entity';

export type OfferingType = 'program' | 'workshop';

// A program or workshop this franchise runs. Where, when and for which ages
// is per group (FranchiseOfferingGroup). The old single age_range / schedule /
// location_id columns are still in the table for the deployed backend; they
// are no longer used (see the pending cleanup in CLAUDE.md).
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

  // Shows or hides the Register / Book button
  @Column({ name: 'registration_open', default: true })
  registrationOpen: boolean;

  @Column({ name: 'sort_order', default: 0 })
  sortOrder: number;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @OneToMany(() => FranchiseOfferingGroup, (group) => group.offering)
  groups: Relation<FranchiseOfferingGroup[]>;
}
