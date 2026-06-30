import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCompanyFields1782756654758 implements MigrationInterface {
    name = 'AddCompanyFields1782756654758'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "companies" ADD "address" character varying`);
        await queryRunner.query(`ALTER TABLE "companies" ADD "phone" character varying`);
        await queryRunner.query(`ALTER TABLE "companies" ADD "email" character varying`);
        await queryRunner.query(`ALTER TABLE "companies" ADD "logo_url" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "companies" DROP COLUMN "logo_url"`);
        await queryRunner.query(`ALTER TABLE "companies" DROP COLUMN "email"`);
        await queryRunner.query(`ALTER TABLE "companies" DROP COLUMN "phone"`);
        await queryRunner.query(`ALTER TABLE "companies" DROP COLUMN "address"`);
    }

}
