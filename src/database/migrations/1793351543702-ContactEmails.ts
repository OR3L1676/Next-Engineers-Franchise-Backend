import {
  TableColumn,
  type MigrationInterface,
  type QueryRunner,
} from 'typeorm';

// Same contact fields on countries and franchises:
//   contact_email      main address (public, shown on the site)
//   additional_emails  extra contact-form recipients (internal)
//
// Expand step only: the old franchise columns public_email / lead_emails are
// copied but kept, because the deployed backend still reads them and dev and
// production share one database. Drop them in a later migration, once the
// backend using these columns is deployed.
const additionalEmails = () =>
  new TableColumn({
    name: 'additional_emails',
    type: 'text',
    isArray: true,
    default: "'{}'",
  });

export class ContactEmails1793351543702 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn('countries', additionalEmails());

    await queryRunner.addColumns('franchises', [
      new TableColumn({
        name: 'contact_email',
        type: 'varchar',
        isNullable: true,
      }),
      additionalEmails(),
    ]);
    await queryRunner.query(
      `UPDATE franchises
       SET contact_email = public_email, additional_emails = lead_emails`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Copy back any changes made while the new columns were in use
    await queryRunner.query(
      `UPDATE franchises
       SET public_email = contact_email, lead_emails = additional_emails`,
    );
    await queryRunner.dropColumns('franchises', [
      'contact_email',
      'additional_emails',
    ]);
    await queryRunner.dropColumn('countries', 'additional_emails');
  }
}
