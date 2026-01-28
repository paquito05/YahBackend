import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema1768791173139 implements MigrationInterface {
    name = 'InitSchema1768791173139'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "memberships" DROP CONSTRAINT "FK_7c1e2fdfed4f6838e0c05ae5051"`);
        await queryRunner.query(`ALTER TABLE "memberships" ADD "FK_user_id" integer`);
        await queryRunner.query(`ALTER TABLE "memberships" ADD CONSTRAINT "FK_e6095e8fd640eef79978a0607c1" FOREIGN KEY ("FK_user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "memberships" DROP CONSTRAINT "FK_e6095e8fd640eef79978a0607c1"`);
        await queryRunner.query(`ALTER TABLE "memberships" DROP COLUMN "FK_user_id"`);
        await queryRunner.query(`ALTER TABLE "memberships" ADD CONSTRAINT "FK_7c1e2fdfed4f6838e0c05ae5051" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
