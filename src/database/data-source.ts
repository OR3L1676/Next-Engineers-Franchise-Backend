import 'dotenv/config';
import { join } from 'node:path';
import { DataSource, type DataSourceOptions } from 'typeorm';
import { appMode } from '../common/environment';
import { Country } from '../sites/entities/country.entity';
import { Franchise } from '../sites/entities/franchise.entity';
import { FranchiseLocation } from '../sites/entities/franchise-location.entity';
import { FranchiseOffering } from '../sites/entities/franchise-offering.entity';
import { FranchiseOfferingGroup } from '../sites/entities/franchise-offering-group.entity';
import { GalleryItem } from '../sites/entities/gallery-item.entity';
import { Partner } from '../sites/entities/partner.entity';
import { SiteEvent } from '../sites/entities/site-event.entity';
import { SiteText } from '../sites/entities/site-text.entity';
import { Stat } from '../sites/entities/stat.entity';
import { TeamMember } from '../sites/entities/team-member.entity';
import { Testimonial } from '../sites/entities/testimonial.entity';
import { Inquiry } from '../inquiries/entities/inquiry.entity';

// .ts when run through ts-node (CLI in development), .js when run from dist
const fileExtension = __filename.endsWith('.ts') ? 'ts' : 'js';

// MODE=PROD → POSTGRES_*_PROD (production database), MODE=DEV → POSTGRES_*_DEV
const dbEnv = (key: string, required = true) => {
  const name = `POSTGRES_${key}_${appMode()}`;
  const value = process.env[name];
  if (required && !value) {
    throw new Error(`${name} is missing (MODE=${appMode()})`);
  }
  return value;
};

// Shared by the Nest app (app.module.ts) and the TypeORM CLI (migrations)
export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: dbEnv('HOSTNAME'),
  port: parseInt(dbEnv('PORT', false) ?? '5432', 10),
  username: dbEnv('USERNAME'),
  password: dbEnv('PASSWORD'),
  database: dbEnv('DATABASE'),
  // Hosted Postgres needs SSL; set POSTGRES_SSL=false for a local database
  ssl:
    process.env.POSTGRES_SSL === 'false'
      ? false
      : { rejectUnauthorized: false },
  // Schema changes only happen through migrations
  synchronize: false,
  entities: [
    Country,
    Franchise,
    FranchiseLocation,
    FranchiseOffering,
    FranchiseOfferingGroup,
    TeamMember,
    SiteEvent,
    Testimonial,
    GalleryItem,
    Partner,
    SiteText,
    Stat,
    Inquiry,
  ],
  migrations: [join(__dirname, 'migrations', `*.${fileExtension}`)],
};

export default new DataSource(dataSourceOptions);
