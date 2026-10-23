import type { MigrationInterface, QueryRunner } from 'typeorm';

// Same keys and order as today's site content
// (front/public/locales/*/plans.json → programLogo, workshop.json → logo)
const PROGRAMS = [
  'mamageniusLogo',
  'crazyInventorsLogo',
  'inventorsSquaredLogo',
  'robologieLogo',
  'firstGradesLogo',
  'secondGradesLogo',
];

const WORKSHOPS = [
  'steamWorkshopImg',
  'summerCampWorkshopImg',
  'birthdayWorkshopImg',
  'goldenAgeWorkshopImg',
  'dreamBuildersWorkshopImg',
  'teamworkWorkshopImg',
];

const offerings = [
  ...PROGRAMS.map((itemKey, index) => ({ type: 'program', itemKey, index })),
  ...WORKSHOPS.map((itemKey, index) => ({ type: 'workshop', itemKey, index })),
];

// Inserts only what's missing, so it's safe on a database that already has data.
// Phone, WhatsApp, locations and local schedules are left for HQ to fill in;
// lead_emails stays empty so contact-form emails keep going to the env recipients.
export class SeedRomaniaBrasov1792758610131 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `INSERT INTO countries (code, name, default_language, languages)
       VALUES ($1, $2::jsonb, $3, $4)
       ON CONFLICT (code) DO NOTHING`,
      [
        'ro',
        JSON.stringify({ ro: 'România', en: 'Romania' }),
        'ro',
        ['ro', 'en'],
      ],
    );

    await queryRunner.query(
      `INSERT INTO franchises (country_id, slug, city, areas, public_email)
       SELECT id, $1, $2::jsonb, $3::jsonb, $4 FROM countries WHERE code = 'ro'
       ON CONFLICT (country_id, slug) DO NOTHING`,
      [
        'brasov',
        JSON.stringify({ ro: 'Brașov', en: 'Brasov' }),
        JSON.stringify({ ro: ['Brașov'], en: ['Brasov'] }),
        'Brasov@nextengineers.com',
      ],
    );

    await queryRunner.query(
      `INSERT INTO franchise_offerings (franchise_id, type, item_key, sort_order)
       SELECT f.id, o.type, o.item_key, o.sort_order
       FROM franchises f
       JOIN countries c ON c.id = f.country_id
       CROSS JOIN unnest($1::varchar[], $2::varchar[], $3::int[])
         AS o(type, item_key, sort_order)
       WHERE c.code = 'ro' AND f.slug = 'brasov'
       ON CONFLICT (franchise_id, type, item_key) DO NOTHING`,
      [
        offerings.map((offering) => offering.type),
        offerings.map((offering) => offering.itemKey),
        offerings.map((offering) => offering.index),
      ],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Offerings and locations are removed by ON DELETE CASCADE
    await queryRunner.query(
      `DELETE FROM franchises
       WHERE slug = 'brasov'
         AND country_id = (SELECT id FROM countries WHERE code = 'ro')`,
    );
    // Keep Romania if other franchises were added to it meanwhile
    await queryRunner.query(
      `DELETE FROM countries c
       WHERE c.code = 'ro'
         AND NOT EXISTS (SELECT 1 FROM franchises f WHERE f.country_id = c.id)`,
    );
  }
}
