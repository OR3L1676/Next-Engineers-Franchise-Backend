import { Check, Column, Entity } from 'typeorm';
import type { LocalizedText } from '../../common/types/localized';
import { SITE_OWNER_CHECK, SiteOwnedRow } from './site-owned-row';

// Franchisee / country manager and instructors ("Meet the team")
@Entity('team_members')
@Check(SITE_OWNER_CHECK)
export class TeamMember extends SiteOwnedRow {
  @Column({ type: 'varchar', length: 120 })
  name: string;

  // e.g. { en: 'Franchise owner', ro: 'Proprietar franciză' }
  @Column({ type: 'jsonb', default: () => "'{}'" })
  role: LocalizedText;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  bio: LocalizedText;

  @Column({ name: 'photo_url', type: 'varchar', nullable: true })
  photoUrl: string | null;

  // The franchisee (franchise) or country manager (country), shown first
  @Column({ name: 'is_lead', default: false })
  isLead: boolean;
}
