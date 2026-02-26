import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSignatureModule1700000006000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      -- Faculties (catálogo global)
      CREATE TABLE faculties (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        code VARCHAR(100) NOT NULL UNIQUE,
        description TEXT NOT NULL,
        is_active BOOLEAN NOT NULL DEFAULT true
      );

      -- Signature schemas (por cuenta/business)
      CREATE TABLE signature_schemas (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        account_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      -- Groups (dentro de un schema)
      CREATE TABLE groups (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        schema_id UUID NOT NULL REFERENCES signature_schemas(id) ON DELETE CASCADE,
        name VARCHAR(100) NOT NULL,
        description TEXT
      );

      -- Signers (personas asignadas a un grupo)
      CREATE TABLE signers (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES users(id),
        is_active BOOLEAN NOT NULL DEFAULT true
      );

      -- Rules (una regla por facultad por schema)
      CREATE TABLE rules (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        schema_id UUID NOT NULL REFERENCES signature_schemas(id) ON DELETE CASCADE,
        faculty_id UUID NOT NULL REFERENCES faculties(id),
        description TEXT
      );

      -- Rule options (alternativas OR)
      CREATE TABLE rule_options (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        rule_id UUID NOT NULL REFERENCES rules(id) ON DELETE CASCADE
      );

      -- Rule option requirements (requisitos AND dentro de una opción)
      CREATE TABLE rule_option_requirements (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        rule_option_id UUID NOT NULL REFERENCES rule_options(id) ON DELETE CASCADE,
        group_id UUID NOT NULL REFERENCES groups(id),
        required_count INTEGER NOT NULL DEFAULT 1
      );

      -- Signature request status
      CREATE TYPE signature_request_status AS ENUM ('pending', 'in_progress', 'completed', 'expired', 'cancelled');

      -- Signature requests
      CREATE TABLE signature_requests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        account_id UUID NOT NULL REFERENCES businesses(id),
        faculty_id UUID NOT NULL REFERENCES faculties(id),
        schema_id UUID NOT NULL REFERENCES signature_schemas(id),
        document_ref TEXT,
        status signature_request_status NOT NULL DEFAULT 'pending',
        created_by UUID NOT NULL REFERENCES users(id),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        expires_at TIMESTAMPTZ
      );

      -- Combination status
      CREATE TYPE combination_status AS ENUM ('possible', 'fulfilled', 'discarded');

      -- Combinations
      CREATE TABLE combinations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        signature_request_id UUID NOT NULL REFERENCES signature_requests(id) ON DELETE CASCADE,
        rule_option_id UUID NOT NULL REFERENCES rule_options(id),
        status combination_status NOT NULL DEFAULT 'possible'
      );

      -- Combination requirements
      CREATE TABLE combination_requirements (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        combination_id UUID NOT NULL REFERENCES combinations(id) ON DELETE CASCADE,
        group_id UUID NOT NULL REFERENCES groups(id),
        required_count INTEGER NOT NULL,
        fulfilled_count INTEGER NOT NULL DEFAULT 0
      );

      -- Signature events
      CREATE TABLE signature_events (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        signature_request_id UUID NOT NULL REFERENCES signature_requests(id) ON DELETE CASCADE,
        signer_id UUID NOT NULL REFERENCES signers(id),
        signed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        ip_address VARCHAR(45),
        signature_hash VARCHAR(255)
      );

      -- Seed faculties
      INSERT INTO faculties (code, description) VALUES
        ('CREATE_WIRE', 'Crear transferencia'),
        ('APPROVE_WIRE', 'Aprobar transferencia'),
        ('REQUEST_LOAN', 'Solicitar préstamo'),
        ('MODIFY_CONTACT_INFO', 'Modificar información de contacto');
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE IF EXISTS signature_events;
      DROP TABLE IF EXISTS combination_requirements;
      DROP TABLE IF EXISTS combinations;
      DROP TYPE IF EXISTS combination_status;
      DROP TABLE IF EXISTS signature_requests;
      DROP TYPE IF EXISTS signature_request_status;
      DROP TABLE IF EXISTS rule_option_requirements;
      DROP TABLE IF EXISTS rule_options;
      DROP TABLE IF EXISTS rules;
      DROP TABLE IF EXISTS signers;
      DROP TABLE IF EXISTS groups;
      DROP TABLE IF EXISTS signature_schemas;
      DROP TABLE IF EXISTS faculties;
    `);
  }
}
