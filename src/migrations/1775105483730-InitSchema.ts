import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema1775105483730 implements MigrationInterface {
    name = 'InitSchema1775105483730'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "product" ("id" SERIAL NOT NULL, "product_name" character varying NOT NULL, "product_price" integer NOT NULL, "product_description" character varying NOT NULL, "product_discount" integer, "product_photo" character varying NOT NULL, "product_subCategory" character varying NOT NULL, "product_color" character varying NOT NULL, "product_amount" integer NOT NULL, "product_attributes" character varying NOT NULL, "product_care" character varying, CONSTRAINT "PK_bebc9158e480b949565b4dc7a82" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "product"`);
    }

}
