import { MigrationInterface, QueryRunner } from "typeorm";

export class CreatePlansPayments1788743905000 implements MigrationInterface {
    name = 'CreatePlansPayments1788743905000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "plans" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "description" text, "price" numeric(10,2) DEFAULT '0', "billing_cycle" character varying DEFAULT 'monthly', "features" text, "is_active" boolean DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_a5e64a9d2e6c1e2e5c6d8bceb22" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "company_payments" ("id" SERIAL NOT NULL, "company_id" integer NOT NULL, "plan_id" integer, "period" character varying(7) NOT NULL, "amount" numeric(10,2) DEFAULT '0', "method" character varying DEFAULT 'transferencia', "reference" character varying, "status" character varying DEFAULT 'COMPLETED', "receipt_number" character varying NOT NULL, "paid_at" TIMESTAMP DEFAULT now(), "created_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_6c1a4b7e0e2c5a8f9d5a6b1c8d9" UNIQUE ("receipt_number"), CONSTRAINT "PK_6c1a4b7e0e2c5a8f9d5a6b1c8d9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "companies" ADD "plan_id" integer`);
        await queryRunner.query(`ALTER TABLE "companies" ADD "plan_status" character varying DEFAULT 'TRIAL'`);
        await queryRunner.query(`ALTER TABLE "companies" ADD "plan_renews_on" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "companies" ADD "trial_ends_on" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "company_payments" ADD CONSTRAINT "FK_7b2c3d4e5f6a7b8c9d0e1f2a3b4" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "company_payments" ADD CONSTRAINT "FK_8c3d4e5f6a7b8c9d0e1f2a3b4c5" FOREIGN KEY ("plan_id") REFERENCES "plans"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "companies" ADD CONSTRAINT "FK_9d4e5f6a7b8c9d0e1f2a3b4c5d6" FOREIGN KEY ("plan_id") REFERENCES "plans"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "companies" DROP CONSTRAINT "FK_9d4e5f6a7b8c9d0e1f2a3b4c5d6"`);
        await queryRunner.query(`ALTER TABLE "company_payments" DROP CONSTRAINT "FK_8c3d4e5f6a7b8c9d0e1f2a3b4c5"`);
        await queryRunner.query(`ALTER TABLE "company_payments" DROP CONSTRAINT "FK_7b2c3d4e5f6a7b8c9d0e1f2a3b4"`);
        await queryRunner.query(`ALTER TABLE "companies" DROP COLUMN "trial_ends_on"`);
        await queryRunner.query(`ALTER TABLE "companies" DROP COLUMN "plan_renews_on"`);
        await queryRunner.query(`ALTER TABLE "companies" DROP COLUMN "plan_status"`);
        await queryRunner.query(`ALTER TABLE "companies" DROP COLUMN "plan_id"`);
        await queryRunner.query(`DROP TABLE "company_payments"`);
        await queryRunner.query(`DROP TABLE "plans"`);
    }

}