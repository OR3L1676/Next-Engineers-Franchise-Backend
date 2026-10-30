import { Check, Column, Entity } from 'typeorm';
import type { LocalizedText } from '../../common/types/localized';
import { SITE_OWNER_CHECK, SiteOwnedRow } from './site-owned-row';

// Parents' quotes
@Entity('testimonials')
@Check(SITE_OWNER_CHECK)
export class Testimonial extends SiteOwnedRow {
  @Column({ name: 'author_name', type: 'varchar', length: 120 })
  authorName: string;

  // e.g. { en: 'Mother of Ana, 7' }
  @Column({ name: 'author_detail', type: 'jsonb', default: () => "'{}'" })
  authorDetail: LocalizedText;

  @Column({ type: 'jsonb' })
  quote: LocalizedText;

  @Column({ name: 'photo_url', type: 'varchar', nullable: true })
  photoUrl: string | null;

  // 1–5, optional
  @Column({ type: 'smallint', nullable: true })
  rating: number | null;
}
