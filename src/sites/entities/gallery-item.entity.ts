import { Check, Column, Entity } from 'typeorm';
import type { LocalizedText } from '../../common/types/localized';
import { SITE_OWNER_CHECK, SiteOwnedRow } from './site-owned-row';

// Photos of local classes and events
@Entity('gallery_items')
@Check(SITE_OWNER_CHECK)
export class GalleryItem extends SiteOwnedRow {
  @Column({ name: 'image_url', type: 'varchar' })
  imageUrl: string;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  caption: LocalizedText;
}
