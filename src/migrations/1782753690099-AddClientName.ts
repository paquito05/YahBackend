import { MigrationInterface, QueryRunner } from "typeorm";

export class AddClientName1782753690099 implements MigrationInterface {
    name = 'AddClientName1782753690099'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" ADD "clientName" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "order" DROP COLUMN "clientName"`);
    }

}
