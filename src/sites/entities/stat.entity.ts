import { Check, Column, Entity } from 'typeorm';
import type { LocalizedText } from '../../common/types/localized';
import { SITE_OWNER_CHECK, SiteOwnedRow } from './site-owned-row';

// Headline numbers: { value: '1,200+', label: { en: 'Kids taught' } }
@Entity('stats')
@Check(SITE_OWNER_CHECK)
export class Stat extends SiteOwnedRow {
  @Column({ type: 'varchar', length: 20 })
  value: string;

  @Column({ type: 'jsonb' })
  label: LocalizedText;
}
