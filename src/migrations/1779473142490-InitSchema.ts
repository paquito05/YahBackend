import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema1779473142490 implements MigrationInterface {
    name = 'InitSchema1779473142490'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" ADD "total" numeric DEFAULT '0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "total"`);
    }

}
