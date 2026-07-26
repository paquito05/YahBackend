import { MigrationInterface, QueryRunner } from "typeorm";

export class CartaEntity1784936375230 implements MigrationInterface {
    name = 'CartaEntity1784936375230'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "cartas" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "description" text, "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "companyId" integer, CONSTRAINT "PK_b9165686b2aa5de35ebffefed47" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "carta_products" ("carta_id" integer NOT NULL, "product_id" integer NOT NULL, CONSTRAINT "PK_e1816968a85b04939f22e18206d" PRIMARY KEY ("carta_id", "product_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_5ad33eb652076e83281bb2e2b5" ON "carta_products" ("carta_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_67774e83362b9f334c727f53ca" ON "carta_products" ("product_id") `);
        await queryRunner.query(`ALTER TABLE "cartas" ADD CONSTRAINT "FK_254585a922be11aa96e44a539a7" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "carta_products" ADD CONSTRAINT "FK_5ad33eb652076e83281bb2e2b50" FOREIGN KEY ("carta_id") REFERENCES "cartas"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "carta_products" ADD CONSTRAINT "FK_67774e83362b9f334c727f53ca1" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "carta_products" DROP CONSTRAINT "FK_67774e83362b9f334c727f53ca1"`);
        await queryRunner.query(`ALTER TABLE "carta_products" DROP CONSTRAINT "FK_5ad33eb652076e83281bb2e2b50"`);
        await queryRunner.query(`ALTER TABLE "cartas" DROP CONSTRAINT "FK_254585a922be11aa96e44a539a7"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_67774e83362b9f334c727f53ca"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_5ad33eb652076e83281bb2e2b5"`);
        await queryRunner.query(`DROP TABLE "carta_products"`);
        await queryRunner.query(`DROP TABLE "cartas"`);
    }

}
