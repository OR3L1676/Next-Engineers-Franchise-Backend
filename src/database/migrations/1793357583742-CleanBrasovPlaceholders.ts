import type { MigrationInterface, QueryRunner } from 'typeorm';

// Removes the PLACEHOLDER values the old `seed:brasov-test` script put on the
// real Brașov franchise (placeholder data now lives on the example franchise
// /ro/demo, see seeds/example-data.ts). Each value is cleared only if it still
// equals the exact placeholder, so anything real entered since is kept.
// Brașov's latitude/longitude stay: they are the real city coordinates.

const BRASOV = `(SELECT f.id FROM franchises f JOIN countries c ON c.id = f.country_id
                 WHERE c.code = 'ro' AND f.slug = 'brasov')`;

const GLOBAL_SOCIALS = {
  facebook: 'https://www.facebook.com/Next.Engineers.group/',
  instagram: 'https://www.instagram.com/next_engineers_group/',
  linkedin: 'https://www.linkedin.com/in/nextengineersltd/',
  youtube: 'https://www.youtube.com/@next_engineers',
  tiktok: 'https://www.tiktok.com/@next_engineers',
};

// [column, placeholder] pairs reset to NULL
const PROFILE_PLACEHOLDERS: [string, string][] = [
  ['phone', '+40 700 000 000'],
  ['whatsapp', '+40700000000'],
  [
    'calendly_url',
    'https://calendly.com/nextengineersglobal/15-minute-intro-call',
  ],
  ['address', 'Strada Exemplu 1, Brașov (test)'],
  [
    'hero_video_url',
    'https://video.wixstatic.com/video/03355b_f6bcd12ab7f341878bb0d21b0e0bfbec/1080p/mp4/file.mp4',
  ],
];

// Program/workshop details the test script set: [item_key, age_range, schedule.en]
const OFFERING_PLACEHOLDERS: [string, string | null, string][] = [
  ['mamageniusLogo', '4-6', 'Monday, 17:00–18:00'],
  ['crazyInventorsLogo', '6-8', 'Tuesday, 17:00–18:15'],
  ['inventorsSquaredLogo', '8-11', 'Wednesday, 17:00–18:15'],
  ['robologieLogo', '8-11', 'Thursday, 14:00–15:00'],
  ['firstGradesLogo', '6-8', 'Monday, 13:00–13:45'],
  ['secondGradesLogo', '8-11', 'Wednesday, 13:00–13:45'],
  ['steamWorkshopImg', '5-12', 'On request'],
  ['summerCampWorkshopImg', '6-12', 'July–August'],
  ['birthdayWorkshopImg', '5-10', 'Saturdays and Sundays'],
  ['goldenAgeWorkshopImg', '60+', 'On request'],
  ['dreamBuildersWorkshopImg', null, 'On request'],
  ['teamworkWorkshopImg', null, 'On request'],
];

export class CleanBrasovPlaceholders1793357583742 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const [column, placeholder] of PROFILE_PLACEHOLDERS) {
      await queryRunner.query(
        `UPDATE franchises SET ${column} = NULL
         WHERE id = ${BRASOV} AND ${column} = $1`,
        [placeholder],
      );
    }

    await queryRunner.query(
      `UPDATE franchises SET socials = '{}'::jsonb
       WHERE id = ${BRASOV} AND socials = $1::jsonb`,
      [JSON.stringify(GLOBAL_SOCIALS)],
    );
    await queryRunner.query(
      `UPDATE franchises SET stats = '{}'::jsonb
       WHERE id = ${BRASOV} AND stats = $1::jsonb`,
      [JSON.stringify({ kidsTaught: 100, schools: 2, yearsActive: 1 })],
    );
    await queryRunner.query(
      `UPDATE franchises SET areas = $2::jsonb
       WHERE id = ${BRASOV} AND areas = $1::jsonb`,
      [
        JSON.stringify({
          ro: ['Brașov', 'Săcele', 'Ghimbav'],
          en: ['Brasov', 'Sacele', 'Ghimbav'],
        }),
        JSON.stringify({ ro: ['Brașov'], en: ['Brasov'] }),
      ],
    );

    for (const [itemKey, ageRange, scheduleEn] of OFFERING_PLACEHOLDERS) {
      await queryRunner.query(
        `UPDATE franchise_offerings SET age_range = NULL, schedule = NULL
         WHERE franchise_id = ${BRASOV} AND item_key = $1
           AND age_range IS NOT DISTINCT FROM $2 AND schedule ->> 'en' = $3`,
        [itemKey, ageRange, scheduleEn],
      );
    }

    // The two "(test)" locations; offerings pointing at them get NULL (FK)
    await queryRunner.query(
      `DELETE FROM franchise_locations
       WHERE franchise_id = ${BRASOV} AND name ->> 'en' LIKE '%(test)'`,
    );
  }

  public down(): Promise<void> {
    // Nothing to restore: the removed values were placeholders, not data.
    return Promise.resolve();
  }
}
