import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBusinesses1700000002000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE business_status AS ENUM ('pending', 'in_review', 'approved', 'rejected');
      CREATE TYPE business_industry AS ENUM (
        'construction', 'security', 'exchange_house', 'casino',
        'technology', 'finance', 'retail', 'other'
      );

      CREATE TABLE businesses (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        tax_id VARCHAR(50) NOT NULL UNIQUE,
        tax_id_type VARCHAR(20) NOT NULL DEFAULT 'CUIT',
        country CHAR(2) NOT NULL,
        industry business_industry NOT NULL,
        status business_status NOT NULL DEFAULT 'pending',
        risk_score INTEGER NOT NULL DEFAULT 0,
        risk_details JSONB,
        created_by UUID NOT NULL REFERENCES users(id),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX idx_businesses_status ON businesses(status);
      CREATE INDEX idx_businesses_country ON businesses(country);
      CREATE INDEX idx_businesses_name ON businesses USING GIN (to_tsvector('simple', name));
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE IF EXISTS businesses;
      DROP TYPE IF EXISTS business_status;
      DROP TYPE IF EXISTS business_industry;
    `);
  }
}