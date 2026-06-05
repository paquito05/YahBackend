import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema1779477128521 implements MigrationInterface {
    name = 'InitSchema1779477128521'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "table" ADD "companyId" integer`);
        await queryRunner.query(`ALTER TABLE "table" ADD CONSTRAINT "FK_e00fef47626ba6b2488fc03f64a" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "table" DROP CONSTRAINT "FK_e00fef47626ba6b2488fc03f64a"`);
        await queryRunner.query(`ALTER TABLE "table" DROP COLUMN "companyId"`);
    }

}
