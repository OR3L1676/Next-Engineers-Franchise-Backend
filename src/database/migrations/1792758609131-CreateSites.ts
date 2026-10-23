import {
  Table,
  type MigrationInterface,
  type QueryRunner,
  type TableColumnOptions,
} from 'typeorm';

// Built with the Table API so constraint/index names come from TypeORM's
// naming strategy and match the entities in src/sites/entities exactly.

const id: TableColumnOptions = {
  name: 'id',
  type: 'int',
  isPrimary: true,
  isGenerated: true,
  generationStrategy: 'increment',
};

const timestamps: TableColumnOptions[] = [
  { name: 'created_at', type: 'timestamp', default: 'now()' },
  { name: 'updated_at', type: 'timestamp', default: 'now()' },
];

const emptyJson = (name: string): TableColumnOptions => ({
  name,
  type: 'jsonb',
  default: "'{}'",
});

const nullableVarchar = (name: string): TableColumnOptions => ({
  name,
  type: 'varchar',
  isNullable: true,
});

const coordinates: TableColumnOptions[] = [
  { name: 'latitude', type: 'double precision', isNullable: true },
  { name: 'longitude', type: 'double precision', isNullable: true },
];

const listing: TableColumnOptions[] = [
  { name: 'sort_order', type: 'int', default: 0 },
  { name: 'is_active', type: 'boolean', default: true },
];

export class CreateSites1792758609131 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'countries',
        columns: [
          id,
          { name: 'code', type: 'varchar', length: '2', isUnique: true },
          { name: 'name', type: 'jsonb' },
          { name: 'default_language', type: 'varchar', length: '10' },
          { name: 'languages', type: 'text', isArray: true },
          { name: 'is_active', type: 'boolean', default: true },
          nullableVarchar('contact_email'),
          nullableVarchar('phone'),
          emptyJson('socials'),
          ...timestamps,
        ],
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'franchises',
        columns: [
          id,
          { name: 'country_id', type: 'int' },
          { name: 'slug', type: 'varchar', length: '60' },
          { name: 'city', type: 'jsonb' },
          emptyJson('areas'),
          {
            name: 'default_language',
            type: 'varchar',
            length: '10',
            isNullable: true,
          },
          { name: 'languages', type: 'text', isArray: true, isNullable: true },
          nullableVarchar('public_email'),
          nullableVarchar('phone'),
          nullableVarchar('whatsapp'),
          nullableVarchar('calendly_url'),
          nullableVarchar('address'),
          ...coordinates,
          emptyJson('socials'),
          {
            name: 'lead_emails',
            type: 'text',
            isArray: true,
            default: "'{}'",
          },
          nullableVarchar('hero_video_url'),
          nullableVarchar('hero_image_url'),
          emptyJson('stats'),
          { name: 'is_active', type: 'boolean', default: true },
          ...timestamps,
        ],
        indices: [{ columnNames: ['country_id', 'slug'], isUnique: true }],
        foreignKeys: [
          {
            columnNames: ['country_id'],
            referencedTableName: 'countries',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
        ],
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'franchise_locations',
        columns: [
          id,
          { name: 'franchise_id', type: 'int' },
          { name: 'name', type: 'jsonb' },
          { name: 'kind', type: 'varchar', length: '30' },
          { name: 'address', type: 'varchar' },
          ...coordinates,
          ...listing,
        ],
        foreignKeys: [
          {
            columnNames: ['franchise_id'],
            referencedTableName: 'franchises',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
        ],
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'franchise_offerings',
        columns: [
          id,
          { name: 'franchise_id', type: 'int' },
          { name: 'type', type: 'varchar', length: '20' },
          { name: 'item_key', type: 'varchar', length: '60' },
          {
            name: 'age_range',
            type: 'varchar',
            length: '20',
            isNullable: true,
          },
          { name: 'schedule', type: 'jsonb', isNullable: true },
          { name: 'location_id', type: 'int', isNullable: true },
          { name: 'registration_open', type: 'boolean', default: true },
          ...listing,
        ],
        indices: [
          {
            columnNames: ['franchise_id', 'type', 'item_key'],
            isUnique: true,
          },
        ],
        foreignKeys: [
          {
            columnNames: ['franchise_id'],
            referencedTableName: 'franchises',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
          {
            columnNames: ['location_id'],
            referencedTableName: 'franchise_locations',
            referencedColumnNames: ['id'],
            onDelete: 'SET NULL',
          },
        ],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('franchise_offerings');
    await queryRunner.dropTable('franchise_locations');
    await queryRunner.dropTable('franchises');
    await queryRunner.dropTable('countries');
  }
}
