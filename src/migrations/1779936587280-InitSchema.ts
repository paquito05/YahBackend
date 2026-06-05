import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema1779936587280 implements MigrationInterface {
    name = 'InitSchema1779936587280'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order_detail" ADD "state" character varying`);
        await queryRunner.query(`ALTER TABLE "order_detail" ADD "created_at" TIMESTAMP DEFAULT now()`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order_detail" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "order_detail" DROP COLUMN "state"`);
    }

}
