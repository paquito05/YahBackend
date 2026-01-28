import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema1769293661647 implements MigrationInterface {
    name = 'InitSchema1769293661647'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_323290a9239ad3d397ad78018e"`);
        await queryRunner.query(`ALTER TABLE "password_resets" DROP COLUMN "token_hash"`);
        await queryRunner.query(`ALTER TABLE "password_resets" DROP COLUMN "used_at"`);
        await queryRunner.query(`ALTER TABLE "password_resets" ADD "token" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "password_resets" ADD "used" boolean NOT NULL DEFAULT false`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "password_resets" DROP COLUMN "used"`);
        await queryRunner.query(`ALTER TABLE "password_resets" DROP COLUMN "token"`);
        await queryRunner.query(`ALTER TABLE "password_resets" ADD "used_at" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "password_resets" ADD "token_hash" character varying NOT NULL`);
        await queryRunner.query(`CREATE INDEX "IDX_323290a9239ad3d397ad78018e" ON "password_resets" ("token_hash") `);
    }

}
