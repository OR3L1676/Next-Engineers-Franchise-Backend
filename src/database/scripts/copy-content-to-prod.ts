import 'dotenv/config';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DataSource, type QueryRunner } from 'typeorm';

// Copies the SITE CONTENT from the dev database to the production database:
//   countries, franchises (+ their locations, offerings, groups) and the section
//   tables (team, events, testimonials, gallery, partners, texts, stats).
// Never copied or changed: inquiries (production keeps its real leads) and
// example rows (dev only).
//
//   npm run content:copy-to-prod              → dry run: does it all, then rolls back
//   npm run content:copy-to-prod -- --apply   → backs up production's content to
//                                               backups/, then commits
//
// Countries match by code and franchises by country + slug and are updated in
// place, so inquiries stay linked to them. Their child rows and section rows are
// replaced by dev's. Production rows that dev doesn't have are left alone.

type Row = Record<string, unknown>;
type Env = 'DEV' | 'PROD';
type Query = (sql: string, params?: unknown[]) => Promise<Row[]>;

const SECTION_TABLES = [
  'team_members',
  'site_events',
  'testimonials',
  'gallery_items',
  'partners',
  'site_texts',
  'stats',
];
const TABLES = [
  'countries',
  'franchises',
  'franchise_locations',
  'franchise_offerings',
  'franchise_offering_groups',
  ...SECTION_TABLES,
];

const connect = (env: Env) => {
  const value = (key: string) => {
    const name = `POSTGRES_${key}_${env}`;
    const found = process.env[name];
    if (!found) throw new Error(`${name} is missing in .env`);
    return found;
  };
  return new DataSource({
    type: 'postgres',
    host: value('HOSTNAME'),
    port: parseInt(process.env[`POSTGRES_PORT_${env}`] ?? '5432', 10),
    username: value('USERNAME'),
    password: value('PASSWORD'),
    database: value('DATABASE'),
    // Same as data-source.ts: POSTGRES_SSL=false for a local database
    ssl:
      process.env.POSTGRES_SSL === 'false'
        ? false
        : { rejectUnauthorized: false },
  }).initialize();
};

const run = async () => {
  const apply = process.argv.includes('--apply');
  if (
    process.env.POSTGRES_HOSTNAME_DEV === process.env.POSTGRES_HOSTNAME_PROD &&
    process.env.POSTGRES_DATABASE_DEV === process.env.POSTGRES_DATABASE_PROD
  ) {
    throw new Error('POSTGRES_*_DEV and POSTGRES_*_PROD are the same database');
  }

  const dev = await connect('DEV');
  const prod = await connect('PROD');
  const runner: QueryRunner = prod.createQueryRunner();
  await runner.connect();
  await runner.startTransaction();
  const devQuery: Query = (sql, params) => dev.query(sql, params);
  const prodQuery: Query = (sql, params) =>
    runner.query(sql, params) as Promise<Row[]>;

  try {
    // A new production database has no tables until its migrations ran
    const prodTables = new Set(
      (
        await prodQuery(
          `select table_name from information_schema.tables where table_schema = 'public'`,
        )
      ).map((row) => row.table_name),
    );
    const missing = [...TABLES, 'inquiries'].filter(
      (table) => !prodTables.has(table),
    );
    if (missing.length) {
      throw new Error(
        `The production database has no ${missing.join(', ')} table(s) yet. ` +
          'Create them first (PowerShell, in back/):\n' +
          '  $env:MODE="PROD"; npm run migration:run; Remove-Item Env:MODE',
      );
    }

    // Columns both databases have (minus id/created_at), with their types
    const columns = new Map<string, [name: string, type: string][]>();
    for (const table of TABLES) {
      const sql = `select column_name, data_type from information_schema.columns
                   where table_schema = 'public' and table_name = $1`;
      const prodColumns = new Set(
        (await prodQuery(sql, [table])).map((row) => row.column_name),
      );
      columns.set(
        table,
        (await devQuery(sql, [table]))
          .filter(
            (row) =>
              prodColumns.has(row.column_name) &&
              !['id', 'created_at'].includes(row.column_name as string),
          )
          .map((row) => [row.column_name as string, row.data_type as string]),
      );
    }

    // jsonb values are sent as JSON text; arrays/dates as they are
    const values = (table: string, row: Row, overrides: Row) =>
      columns.get(table)!.map(([name, type]) => {
        const value = name in overrides ? overrides[name] : row[name];
        return type === 'jsonb' && value != null
          ? JSON.stringify(value)
          : value;
      });
    const placeholder = (type: string, index: number) =>
      type === 'jsonb' ? `$${index + 1}::jsonb` : `$${index + 1}`;

    const insert = async (table: string, row: Row, overrides: Row = {}) => {
      const tableColumns = columns.get(table)!;
      const [inserted] = await prodQuery(
        `insert into "${table}" (${tableColumns.map(([name]) => `"${name}"`).join(', ')})
         values (${tableColumns.map(([, type], i) => placeholder(type, i)).join(', ')})
         returning id`,
        values(table, row, overrides),
      );
      return inserted.id as number;
    };
    const update = async (
      table: string,
      id: number,
      row: Row,
      overrides: Row,
    ) => {
      const tableColumns = columns.get(table)!;
      await prodQuery(
        `update "${table}" set ${tableColumns
          .map(([name, type], i) => `"${name}" = ${placeholder(type, i)}`)
          .join(', ')} where id = $${tableColumns.length + 1}`,
        [...values(table, row, overrides), id],
      );
      return id;
    };

    // Real (non-example) rows per table, plus the inquiries that must not change
    const counts = async () => {
      const result: Record<string, number> = {};
      for (const table of TABLES) {
        const realOnly = ['franchises', ...SECTION_TABLES].includes(table)
          ? ' where not is_example'
          : '';
        const [row] = await prodQuery(
          `select count(*)::int n from "${table}"${realOnly}`,
        );
        result[table] = row.n as number;
      }
      const [inquiries] = await prodQuery(
        `select count(*)::int n, count(franchise_id)::int linked from inquiries`,
      );
      result['inquiries'] = inquiries.n as number;
      result['inquiries linked to a franchise'] = inquiries.linked as number;
      return result;
    };

    const before = await counts();

    if (apply) {
      const backup: Record<string, Row[]> = {};
      for (const table of TABLES) {
        backup[table] = await prodQuery(`select * from "${table}" order by id`);
      }
      const folder = join(process.cwd(), 'backups');
      mkdirSync(folder, { recursive: true });
      const file = join(
        folder,
        `prod-content-${new Date().toISOString().replace(/[:.]/g, '-')}.json`,
      );
      writeFileSync(file, JSON.stringify(backup, null, 2));
      console.log(`Backup of production's content: ${file}`);
    }

    // Countries, by code
    const countryIds = new Map<number, number>();
    for (const country of await devQuery(
      'select * from countries order by id',
    )) {
      const [match] = await prodQuery(
        'select id from countries where code = $1',
        [country.code],
      );
      countryIds.set(
        country.id as number,
        match
          ? await update('countries', match.id as number, country, {})
          : await insert('countries', country),
      );
    }

    // Real franchises, by country + slug
    const franchiseIds = new Map<number, number>();
    for (const franchise of await devQuery(
      'select * from franchises where not is_example order by id',
    )) {
      const countryId = countryIds.get(franchise.country_id as number);
      const [match] = await prodQuery(
        'select id from franchises where country_id = $1 and lower(slug) = lower($2)',
        [countryId, franchise.slug],
      );
      const overrides = { country_id: countryId };
      franchiseIds.set(
        franchise.id as number,
        match
          ? await update('franchises', match.id as number, franchise, overrides)
          : await insert('franchises', franchise, overrides),
      );
    }

    // Each franchise's locations, offerings and groups (replaced)
    const locationIds = new Map<number, number>();
    const location = (id: unknown) =>
      id == null ? null : (locationIds.get(id as number) ?? null);
    for (const [devId, prodId] of franchiseIds) {
      // Groups go with their offerings (ON DELETE CASCADE)
      await prodQuery(
        'delete from franchise_offerings where franchise_id = $1',
        [prodId],
      );
      await prodQuery(
        'delete from franchise_locations where franchise_id = $1',
        [prodId],
      );
      for (const row of await devQuery(
        'select * from franchise_locations where franchise_id = $1 order by id',
        [devId],
      )) {
        locationIds.set(
          row.id as number,
          await insert('franchise_locations', row, { franchise_id: prodId }),
        );
      }
      for (const offering of await devQuery(
        'select * from franchise_offerings where franchise_id = $1 order by id',
        [devId],
      )) {
        const offeringId = await insert('franchise_offerings', offering, {
          franchise_id: prodId,
          location_id: location(offering.location_id),
        });
        for (const group of await devQuery(
          'select * from franchise_offering_groups where offering_id = $1 order by id',
          [offering.id],
        )) {
          await insert('franchise_offering_groups', group, {
            offering_id: offeringId,
            location_id: location(group.location_id),
          });
        }
      }
    }

    // Section rows of each country and franchise (real rows replaced)
    const owners: [column: string, devId: number, prodId: number][] = [
      ...[...countryIds].map(([devId, prodId]): [string, number, number] => [
        'country_id',
        devId,
        prodId,
      ]),
      ...[...franchiseIds].map(([devId, prodId]): [string, number, number] => [
        'franchise_id',
        devId,
        prodId,
      ]),
    ];
    for (const table of SECTION_TABLES) {
      for (const [column, devId, prodId] of owners) {
        await prodQuery(
          `delete from "${table}" where "${column}" = $1 and not is_example`,
          [prodId],
        );
        for (const row of await devQuery(
          `select * from "${table}" where "${column}" = $1 and not is_example order by id`,
          [devId],
        )) {
          await insert(table, row, {
            country_id: column === 'country_id' ? prodId : null,
            franchise_id: column === 'franchise_id' ? prodId : null,
            ...(table === 'site_events'
              ? { location_id: location(row.location_id) }
              : {}),
          });
        }
      }
    }

    const after = await counts();
    console.log('Production (real rows)            before → after');
    for (const key of Object.keys(after)) {
      console.log(`  ${key.padEnd(32)} ${before[key]} → ${after[key]}`);
    }
    if (
      before['inquiries'] !== after['inquiries'] ||
      before['inquiries linked to a franchise'] !==
        after['inquiries linked to a franchise']
    ) {
      throw new Error('Inquiries would change; nothing was written.');
    }

    if (apply) {
      await runner.commitTransaction();
      console.log('Done: production now has dev’s site content.');
    } else {
      await runner.rollbackTransaction();
      console.log(
        'Dry run: nothing was written. Run with -- --apply to copy for real.',
      );
    }
  } catch (error) {
    await runner.rollbackTransaction();
    throw error;
  } finally {
    await runner.release();
    await prod.destroy();
    await dev.destroy();
  }
};

run().catch((error) => {
  // The message is enough (a database error names the table/column)
  console.error(error instanceof Error ? error.message : error);
  console.error('Nothing was written to production.');
  process.exitCode = 1;
});
