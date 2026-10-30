import {
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  type Relation,
} from 'typeorm';
import type { LocalizedText } from '../../common/types/localized';
import { FranchiseLocation } from './franchise-location.entity';
import { SITE_OWNER_CHECK, SiteOwnedRow } from './site-owned-row';

export const EVENT_KINDS = ['camp', 'open_day', 'workshop', 'other'] as const;
export type EventKind = (typeof EVENT_KINDS)[number];

// Dated happenings: camps, open days, workshops. Past events are hidden.
@Entity('site_events')
@Check(SITE_OWNER_CHECK)
export class SiteEvent extends SiteOwnedRow {
  @Column({ type: 'varchar', length: 20 })
  kind: EventKind;

  @Column({ type: 'jsonb' })
  title: LocalizedText;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  description: LocalizedText;

  @Column({ name: 'starts_at', type: 'timestamptz' })
  startsAt: Date;

  @Column({ name: 'ends_at', type: 'timestamptz', nullable: true })
  endsAt: Date | null;

  // A franchise location, or a free-text address (e.g. for country events)
  @ManyToOne(() => FranchiseLocation, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'location_id' })
  location: Relation<FranchiseLocation> | null;

  @Column({ name: 'location_id', type: 'int', nullable: true })
  locationId: number | null;

  @Column({ type: 'varchar', nullable: true })
  address: string | null;

  @Column({ name: 'image_url', type: 'varchar', nullable: true })
  imageUrl: string | null;

  // Program/workshop this event belongs to, e.g. 'summerCampWorkshopImg'
  @Column({ name: 'item_key', type: 'varchar', length: 60, nullable: true })
  itemKey: string | null;
}
