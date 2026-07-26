import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema1784923156175 implements MigrationInterface {
    name = 'InitSchema1784923156175'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "cash" ADD "companyId" integer`);
        await queryRunner.query(`ALTER TABLE "cash" ADD CONSTRAINT "FK_0b62468b4754595ebde7ab00e97" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "cash" DROP CONSTRAINT "FK_0b62468b4754595ebde7ab00e97"`);
        await queryRunner.query(`ALTER TABLE "cash" DROP COLUMN "companyId"`);
    }

}
