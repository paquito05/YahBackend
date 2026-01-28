import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema1768790590097 implements MigrationInterface {
    name = 'InitSchema1768790590097'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "memberships" DROP CONSTRAINT "fk_membership_user"`);
        await queryRunner.query(`ALTER TABLE "memberships" DROP CONSTRAINT "fk_membership_company"`);
        await queryRunner.query(`ALTER TABLE "memberships" DROP CONSTRAINT "uq_user_company"`);
        await queryRunner.query(`ALTER TABLE "memberships" DROP COLUMN "is_owner"`);
        await queryRunner.query(`ALTER TABLE "companies" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "companies" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "memberships" ADD "isOwner" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`ALTER TABLE "memberships" ALTER COLUMN "user_id" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "memberships" ALTER COLUMN "company_id" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "memberships" ADD CONSTRAINT "FK_7c1e2fdfed4f6838e0c05ae5051" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "memberships" ADD CONSTRAINT "FK_ca5b88fd94eb8b6d630d3e7f867" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "memberships" DROP CONSTRAINT "FK_ca5b88fd94eb8b6d630d3e7f867"`);
        await queryRunner.query(`ALTER TABLE "memberships" DROP CONSTRAINT "FK_7c1e2fdfed4f6838e0c05ae5051"`);
        await queryRunner.query(`ALTER TABLE "memberships" ALTER COLUMN "company_id" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "memberships" ALTER COLUMN "user_id" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "memberships" DROP COLUMN "isOwner"`);
        await queryRunner.query(`ALTER TABLE "companies" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "companies" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "memberships" ADD "is_owner" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`ALTER TABLE "memberships" ADD CONSTRAINT "uq_user_company" UNIQUE ("user_id", "company_id")`);
        await queryRunner.query(`ALTER TABLE "memberships" ADD CONSTRAINT "fk_membership_company" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "memberships" ADD CONSTRAINT "fk_membership_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
