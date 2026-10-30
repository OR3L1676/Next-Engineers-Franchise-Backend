import { Check, Column, Entity } from 'typeorm';
import type { LocalizedText } from '../../common/types/localized';
import { SITE_OWNER_CHECK, SiteOwnedRow } from './site-owned-row';

export const SITE_TEXT_KEYS = ['story', 'institutions'] as const;
export type SiteTextKey = (typeof SITE_TEXT_KEYS)[number];

// Longer site-specific texts: the franchise/country story, and the text of the
// "for schools, kindergartens & municipalities" section
@Entity('site_texts')
@Check(SITE_OWNER_CHECK)
export class SiteText extends SiteOwnedRow {
  @Column({ type: 'varchar', length: 40 })
  key: SiteTextKey;

  @Column({ type: 'jsonb' })
  text: LocalizedText;
}
