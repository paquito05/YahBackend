import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema1782409625693 implements MigrationInterface {
    name = 'InitSchema1782409625693'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "table" DROP CONSTRAINT "UQ_54d68e5dfeea1244c6642cd77f5"`);
        await queryRunner.query(`ALTER TABLE "table" ADD CONSTRAINT "UQ_5161a36734e9625e84a233dc7a8" UNIQUE ("number", "companyId")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "table" DROP CONSTRAINT "UQ_5161a36734e9625e84a233dc7a8"`);
        await queryRunner.query(`ALTER TABLE "table" ADD CONSTRAINT "UQ_54d68e5dfeea1244c6642cd77f5" UNIQUE ("number")`);
    }

}
