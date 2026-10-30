import { Check, Column, Entity } from 'typeorm';
import { SITE_OWNER_CHECK, SiteOwnedRow } from './site-owned-row';

export const PARTNER_KINDS = [
  'school',
  'kindergarten',
  'municipality',
  'company',
  'other',
] as const;
export type PartnerKind = (typeof PARTNER_KINDS)[number];

// Partner schools, kindergartens, municipalities… (logo strip)
@Entity('partners')
@Check(SITE_OWNER_CHECK)
export class Partner extends SiteOwnedRow {
  @Column({ type: 'varchar', length: 160 })
  name: string;

  @Column({ type: 'varchar', length: 20 })
  kind: PartnerKind;

  @Column({ name: 'logo_url', type: 'varchar', nullable: true })
  logoUrl: string | null;

  @Column({ name: 'website_url', type: 'varchar', nullable: true })
  websiteUrl: string | null;
}
