import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateDocuments1700000003000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE document_type AS ENUM ('fiscal_certificate', 'registration_certificate', 'insurance_policy', 'other');

      CREATE TABLE documents (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
        type document_type NOT NULL,
        filename VARCHAR(500) NOT NULL,
        s3_key VARCHAR(1000) NOT NULL,
        s3_url VARCHAR(2000) NOT NULL,
        mime_type VARCHAR(100) NOT NULL,
        size_bytes INTEGER NOT NULL,
        uploaded_by UUID NOT NULL REFERENCES users(id),
        uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX idx_documents_business ON documents(business_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE IF EXISTS documents;
      DROP TYPE IF EXISTS document_type;
    `);
  }
}
