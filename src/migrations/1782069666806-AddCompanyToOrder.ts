import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCompanyToOrder1782069666806 implements MigrationInterface {
    name = 'AddCompanyToOrder1782069666806'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" ADD "companyId" integer`);
        await queryRunner.query(`ALTER TABLE "order" ADD CONSTRAINT "FK_75c9ce255f89db219917013e0fc" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" DROP CONSTRAINT "FK_75c9ce255f89db219917013e0fc"`);
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "companyId"`);
    }

}
