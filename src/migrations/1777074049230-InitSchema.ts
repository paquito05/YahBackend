import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema1777074049230 implements MigrationInterface {
    name = 'InitSchema1777074049230'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "table" ("id" SERIAL NOT NULL, "number" character varying, "state" character varying, "capacity" integer NOT NULL, "isActive" boolean NOT NULL, CONSTRAINT "UQ_54d68e5dfeea1244c6642cd77f5" UNIQUE ("number"), CONSTRAINT "PK_28914b55c485fc2d7a101b1b2a4" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "payment" ("id" SERIAL NOT NULL, "method" character varying, "amount" numeric DEFAULT '0', "orderId" integer, CONSTRAINT "PK_fcaec7df5adf9cac408c686b2ab" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "client" ("id" SERIAL NOT NULL, "nombre" character varying NOT NULL, "type_document" character varying, "number_document" character varying, CONSTRAINT "PK_96da49381769303a6515a8785c7" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "invoice" ("id" SERIAL NOT NULL, "type" character varying, "serie" character varying, "number" character varying, "total" numeric(10,2), "state_sunat" character varying, "date" TIMESTAMP NOT NULL DEFAULT now(), "clientId" integer, CONSTRAINT "PK_15d25c200d9bcd8a33f698daf18" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "order" ("id" SERIAL NOT NULL, "state" character varying, "fecha" TIMESTAMP DEFAULT now(), "type" character varying, "tableId" integer, "userId" integer, CONSTRAINT "PK_1031171c13130102495201e3e20" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "order_detail" ("id" SERIAL NOT NULL, "quantity" integer DEFAULT '1', "unit_price" numeric DEFAULT '0', "subtotal" numeric DEFAULT '0', "orderId" integer, "productId" integer, CONSTRAINT "PK_0afbab1fa98e2fb0be8e74f6b38" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "cash_movement" ("id" SERIAL NOT NULL, "type" character varying, "monto" numeric(10,2), "descripcion" character varying(255), "fecha" TIMESTAMP DEFAULT now(), "cashId" integer, CONSTRAINT "PK_66bd739ff97dd3242e7d53a2780" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "cash" ("id" SERIAL NOT NULL, "fecha_apertura" TIMESTAMP DEFAULT now(), "fecha_cierre" TIMESTAMP, "monto_apertura" numeric(10,2), "monto_cierre" numeric(10,2), "userId" integer, CONSTRAINT "PK_4c783e1bd52fcdfacfb74499a13" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "payment" ADD CONSTRAINT "FK_d09d285fe1645cd2f0db811e293" FOREIGN KEY ("orderId") REFERENCES "order"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "invoice" ADD CONSTRAINT "FK_f18e9b95fe80b1f554d1cb6c23b" FOREIGN KEY ("clientId") REFERENCES "client"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "order" ADD CONSTRAINT "FK_a9757413db9333d4bb21a2a42aa" FOREIGN KEY ("tableId") REFERENCES "table"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "order" ADD CONSTRAINT "FK_caabe91507b3379c7ba73637b84" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "order_detail" ADD CONSTRAINT "FK_88850b85b38a8a2ded17a1f5369" FOREIGN KEY ("orderId") REFERENCES "order"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "order_detail" ADD CONSTRAINT "FK_a3647bd11aed3cf968c9ce9b835" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "cash_movement" ADD CONSTRAINT "FK_779d4330d5999b9240a3b269116" FOREIGN KEY ("cashId") REFERENCES "cash"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "cash" ADD CONSTRAINT "FK_3bc8ef4eeb7de94401f62aa00ad" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "cash" DROP CONSTRAINT "FK_3bc8ef4eeb7de94401f62aa00ad"`);
        await queryRunner.query(`ALTER TABLE "cash_movement" DROP CONSTRAINT "FK_779d4330d5999b9240a3b269116"`);
        await queryRunner.query(`ALTER TABLE "order_detail" DROP CONSTRAINT "FK_a3647bd11aed3cf968c9ce9b835"`);
        await queryRunner.query(`ALTER TABLE "order_detail" DROP CONSTRAINT "FK_88850b85b38a8a2ded17a1f5369"`);
        await queryRunner.query(`ALTER TABLE "order" DROP CONSTRAINT "FK_caabe91507b3379c7ba73637b84"`);
        await queryRunner.query(`ALTER TABLE "order" DROP CONSTRAINT "FK_a9757413db9333d4bb21a2a42aa"`);
        await queryRunner.query(`ALTER TABLE "invoice" DROP CONSTRAINT "FK_f18e9b95fe80b1f554d1cb6c23b"`);
        await queryRunner.query(`ALTER TABLE "payment" DROP CONSTRAINT "FK_d09d285fe1645cd2f0db811e293"`);
        await queryRunner.query(`DROP TABLE "cash"`);
        await queryRunner.query(`DROP TABLE "cash_movement"`);
        await queryRunner.query(`DROP TABLE "order_detail"`);
        await queryRunner.query(`DROP TABLE "order"`);
        await queryRunner.query(`DROP TABLE "invoice"`);
        await queryRunner.query(`DROP TABLE "client"`);
        await queryRunner.query(`DROP TABLE "payment"`);
        await queryRunner.query(`DROP TABLE "table"`);
    }

}
