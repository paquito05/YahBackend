import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema1768791073035 implements MigrationInterface {
    name = 'InitSchema1768791073035'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "memberships" RENAME COLUMN "isOwner" TO "is_owner"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "memberships" RENAME COLUMN "is_owner" TO "isOwner"`);
    }

}
