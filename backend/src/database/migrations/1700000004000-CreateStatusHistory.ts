import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateStatusHistory1700000004000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE status_history (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
        from_status business_status,
        to_status business_status NOT NULL,
        changed_by UUID NOT NULL REFERENCES users(id),
        notes TEXT,
        changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX idx_status_history_business ON status_history(business_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS status_history;`);
  }
}
