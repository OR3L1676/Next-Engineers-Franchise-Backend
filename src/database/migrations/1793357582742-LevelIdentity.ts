import { MigrationInterface, QueryRunner } from 'typeorm';

// Level identity: per-site sections (team, events, testimonials, gallery,
// partners, texts, stats), program groups, example flags, inquiries.
//
// Generated, then edited: the old franchise columns (public_email, lead_emails,
// stats) and offering columns (age_range, schedule, location_id) are NOT
// dropped here, because the deployed backend still reads them and dev and
// production share one database. Drop them in a later cleanup migration.

export class LevelIdentity1793357582742 implements MigrationInterface {
  name = 'LevelIdentity1793357582742';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "franchise_offering_groups" ("id" SERIAL NOT NULL, "age_range" character varying(20), "schedule" jsonb, "sort_order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, "offering_id" integer NOT NULL, "location_id" integer, CONSTRAINT "PK_a2f5db09db7ce77733509c9d7d2" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "gallery_items" ("id" SERIAL NOT NULL, "country_id" integer, "franchise_id" integer, "is_example" boolean NOT NULL DEFAULT false, "sort_order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, "image_url" character varying NOT NULL, "caption" jsonb NOT NULL DEFAULT '{}', CONSTRAINT "CHK_0d11b10f5b354d7e15a97b36e3" CHECK (num_nonnulls("country_id", "franchise_id") = 1), CONSTRAINT "PK_ca2915427d004dec2ff17f45a49" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "partners" ("id" SERIAL NOT NULL, "country_id" integer, "franchise_id" integer, "is_example" boolean NOT NULL DEFAULT false, "sort_order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, "name" character varying(160) NOT NULL, "kind" character varying(20) NOT NULL, "logo_url" character varying, "website_url" character varying, CONSTRAINT "CHK_d2ae1cf4f7aa2e127ada1c12c1" CHECK (num_nonnulls("country_id", "franchise_id") = 1), CONSTRAINT "PK_998645b20820e4ab99aeae03b41" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "site_events" ("id" SERIAL NOT NULL, "country_id" integer, "franchise_id" integer, "is_example" boolean NOT NULL DEFAULT false, "sort_order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, "kind" character varying(20) NOT NULL, "title" jsonb NOT NULL, "description" jsonb NOT NULL DEFAULT '{}', "starts_at" TIMESTAMP WITH TIME ZONE NOT NULL, "ends_at" TIMESTAMP WITH TIME ZONE, "location_id" integer, "address" character varying, "image_url" character varying, "item_key" character varying(60), CONSTRAINT "CHK_122f9b0f1241350ae7c3abaf6d" CHECK (num_nonnulls("country_id", "franchise_id") = 1), CONSTRAINT "PK_a7ff845643777c7b38a1f015127" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "site_texts" ("id" SERIAL NOT NULL, "country_id" integer, "franchise_id" integer, "is_example" boolean NOT NULL DEFAULT false, "sort_order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, "key" character varying(40) NOT NULL, "text" jsonb NOT NULL, CONSTRAINT "CHK_7690a0bc447a9fb85d3bb709cf" CHECK (num_nonnulls("country_id", "franchise_id") = 1), CONSTRAINT "PK_bc8d8d8a03c2b95e05509e2cf79" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "stats" ("id" SERIAL NOT NULL, "country_id" integer, "franchise_id" integer, "is_example" boolean NOT NULL DEFAULT false, "sort_order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, "value" character varying(20) NOT NULL, "label" jsonb NOT NULL, CONSTRAINT "CHK_ee51538b3e5b7edaac9ecccfb4" CHECK (num_nonnulls("country_id", "franchise_id") = 1), CONSTRAINT "PK_c76e93dfef28ba9b6942f578ab1" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "team_members" ("id" SERIAL NOT NULL, "country_id" integer, "franchise_id" integer, "is_example" boolean NOT NULL DEFAULT false, "sort_order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, "name" character varying(120) NOT NULL, "role" jsonb NOT NULL DEFAULT '{}', "bio" jsonb NOT NULL DEFAULT '{}', "photo_url" character varying, "is_lead" boolean NOT NULL DEFAULT false, CONSTRAINT "CHK_f2e80d265e6c2b21337c98d34a" CHECK (num_nonnulls("country_id", "franchise_id") = 1), CONSTRAINT "PK_ca3eae89dcf20c9fd95bf7460aa" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "testimonials" ("id" SERIAL NOT NULL, "country_id" integer, "franchise_id" integer, "is_example" boolean NOT NULL DEFAULT false, "sort_order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, "author_name" character varying(120) NOT NULL, "author_detail" jsonb NOT NULL DEFAULT '{}', "quote" jsonb NOT NULL, "photo_url" character varying, "rating" smallint, CONSTRAINT "CHK_cb0ee27b09c920e7703d641b3c" CHECK (num_nonnulls("country_id", "franchise_id") = 1), CONSTRAINT "PK_63b03c608bd258f115a0a4a1060" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "inquiries" ("id" SERIAL NOT NULL, "type" character varying(20) NOT NULL, "first_name" character varying(60) NOT NULL, "last_name" character varying(60), "email" character varying(254) NOT NULL, "phone" character varying(30) NOT NULL, "language" character varying(10), "details" jsonb NOT NULL DEFAULT '{}', "status" character varying(20) NOT NULL DEFAULT 'new', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "country_id" integer, "franchise_id" integer, CONSTRAINT "PK_ceacaa439988b25eb9459e694d9" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_2f27df587290021d77460758e3" ON "inquiries" ("created_at") `,
    );
    await queryRunner.query(
      `ALTER TABLE "franchises" ADD "is_example" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "countries" ADD "latitude" double precision`,
    );
    await queryRunner.query(
      `ALTER TABLE "countries" ADD "longitude" double precision`,
    );
    await queryRunner.query(
      `ALTER TABLE "countries" ADD "hero_video_url" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "countries" ADD "hero_image_url" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "franchise_offering_groups" ADD CONSTRAINT "FK_004cd848a110b118e503204cc67" FOREIGN KEY ("offering_id") REFERENCES "franchise_offerings"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "franchise_offering_groups" ADD CONSTRAINT "FK_612697260a8172c48cbedadc3a2" FOREIGN KEY ("location_id") REFERENCES "franchise_locations"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "gallery_items" ADD CONSTRAINT "FK_dcfa6b8163ff110fbf23834875f" FOREIGN KEY ("country_id") REFERENCES "countries"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "gallery_items" ADD CONSTRAINT "FK_2224210846b41685660d4049da6" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "partners" ADD CONSTRAINT "FK_38ba77f691d4b8371f4a5cbc4ac" FOREIGN KEY ("country_id") REFERENCES "countries"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "partners" ADD CONSTRAINT "FK_78bcfad3f40119d5d29752c4707" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "site_events" ADD CONSTRAINT "FK_93f6f88b8257c4f91a1cd166ed1" FOREIGN KEY ("country_id") REFERENCES "countries"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "site_events" ADD CONSTRAINT "FK_6d9e673b12b79f3a19e6ff41381" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "site_events" ADD CONSTRAINT "FK_6b65b8a2c461398009df17b5ccf" FOREIGN KEY ("location_id") REFERENCES "franchise_locations"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "site_texts" ADD CONSTRAINT "FK_704f06b755d35d4f4b9fb312c64" FOREIGN KEY ("country_id") REFERENCES "countries"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "site_texts" ADD CONSTRAINT "FK_57d1efe6f2b0f4c68aca96ca376" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "stats" ADD CONSTRAINT "FK_d515ffee7e8dd0c19bf4718a477" FOREIGN KEY ("country_id") REFERENCES "countries"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "stats" ADD CONSTRAINT "FK_d57998e4287bc4f3dc4e476977e" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "team_members" ADD CONSTRAINT "FK_d9367f4f9f0b1cbad70fdab96d7" FOREIGN KEY ("country_id") REFERENCES "countries"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "team_members" ADD CONSTRAINT "FK_dbede4aa6d4bffef8dfd492e3fd" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "testimonials" ADD CONSTRAINT "FK_3f299f7ca5da894b2f9f50aaff9" FOREIGN KEY ("country_id") REFERENCES "countries"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "testimonials" ADD CONSTRAINT "FK_76fd1efa168652ae518041f544d" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "inquiries" ADD CONSTRAINT "FK_7a6e185c04a191cfe9107311a8a" FOREIGN KEY ("country_id") REFERENCES "countries"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "inquiries" ADD CONSTRAINT "FK_0d40b416d7aa310bfa4ac623be1" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );

    // Map position of Romania (centre of the country) for the global map
    await queryRunner.query(
      `UPDATE "countries" SET "latitude" = 45.9432, "longitude" = 24.9668 WHERE "code" = 'ro' AND "latitude" IS NULL`,
    );
    // Map position of Brașov (city centre), for the country/global maps
    await queryRunner.query(
      `UPDATE "franchises" SET "latitude" = 45.6427, "longitude" = 25.5887 WHERE "slug" = 'brasov' AND "latitude" IS NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Example franchises (e.g. /ro/demo) must go before their is_example flag
    // does, or they would turn into real, visible franchises
    await queryRunner.query(
      `DELETE FROM "franchises" WHERE "is_example" = true`,
    );
    await queryRunner.query(
      `ALTER TABLE "inquiries" DROP CONSTRAINT "FK_0d40b416d7aa310bfa4ac623be1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "inquiries" DROP CONSTRAINT "FK_7a6e185c04a191cfe9107311a8a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "testimonials" DROP CONSTRAINT "FK_76fd1efa168652ae518041f544d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "testimonials" DROP CONSTRAINT "FK_3f299f7ca5da894b2f9f50aaff9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "team_members" DROP CONSTRAINT "FK_dbede4aa6d4bffef8dfd492e3fd"`,
    );
    await queryRunner.query(
      `ALTER TABLE "team_members" DROP CONSTRAINT "FK_d9367f4f9f0b1cbad70fdab96d7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "stats" DROP CONSTRAINT "FK_d57998e4287bc4f3dc4e476977e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "stats" DROP CONSTRAINT "FK_d515ffee7e8dd0c19bf4718a477"`,
    );
    await queryRunner.query(
      `ALTER TABLE "site_texts" DROP CONSTRAINT "FK_57d1efe6f2b0f4c68aca96ca376"`,
    );
    await queryRunner.query(
      `ALTER TABLE "site_texts" DROP CONSTRAINT "FK_704f06b755d35d4f4b9fb312c64"`,
    );
    await queryRunner.query(
      `ALTER TABLE "site_events" DROP CONSTRAINT "FK_6b65b8a2c461398009df17b5ccf"`,
    );
    await queryRunner.query(
      `ALTER TABLE "site_events" DROP CONSTRAINT "FK_6d9e673b12b79f3a19e6ff41381"`,
    );
    await queryRunner.query(
      `ALTER TABLE "site_events" DROP CONSTRAINT "FK_93f6f88b8257c4f91a1cd166ed1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "partners" DROP CONSTRAINT "FK_78bcfad3f40119d5d29752c4707"`,
    );
    await queryRunner.query(
      `ALTER TABLE "partners" DROP CONSTRAINT "FK_38ba77f691d4b8371f4a5cbc4ac"`,
    );
    await queryRunner.query(
      `ALTER TABLE "gallery_items" DROP CONSTRAINT "FK_2224210846b41685660d4049da6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "gallery_items" DROP CONSTRAINT "FK_dcfa6b8163ff110fbf23834875f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "franchise_offering_groups" DROP CONSTRAINT "FK_612697260a8172c48cbedadc3a2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "franchise_offering_groups" DROP CONSTRAINT "FK_004cd848a110b118e503204cc67"`,
    );
    await queryRunner.query(
      `ALTER TABLE "countries" DROP COLUMN "hero_image_url"`,
    );
    await queryRunner.query(
      `ALTER TABLE "countries" DROP COLUMN "hero_video_url"`,
    );
    await queryRunner.query(`ALTER TABLE "countries" DROP COLUMN "longitude"`);
    await queryRunner.query(`ALTER TABLE "countries" DROP COLUMN "latitude"`);
    await queryRunner.query(
      `ALTER TABLE "franchises" DROP COLUMN "is_example"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_2f27df587290021d77460758e3"`,
    );
    await queryRunner.query(`DROP TABLE "inquiries"`);
    await queryRunner.query(`DROP TABLE "testimonials"`);
    await queryRunner.query(`DROP TABLE "team_members"`);
    await queryRunner.query(`DROP TABLE "stats"`);
    await queryRunner.query(`DROP TABLE "site_texts"`);
    await queryRunner.query(`DROP TABLE "site_events"`);
    await queryRunner.query(`DROP TABLE "partners"`);
    await queryRunner.query(`DROP TABLE "gallery_items"`);
    await queryRunner.query(`DROP TABLE "franchise_offering_groups"`);
  }
}
