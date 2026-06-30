import { MigrationInterface, QueryRunner } from "typeorm";

export class AddBillingWhatsapp1782409733757 implements MigrationInterface {
    name = 'AddBillingWhatsapp1782409733757'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "document" ("id" SERIAL NOT NULL, "type" character varying, "documentNumber" character varying, "clientName" character varying, "pdfUrl" character varying, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "orderId" integer, CONSTRAINT "PK_e57d3357f83f3cdc0acffc3d777" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "whatsapp_log" ("id" SERIAL NOT NULL, "phone" character varying NOT NULL, "status" character varying NOT NULL DEFAULT 'PENDING', "sentAt" TIMESTAMP NOT NULL DEFAULT now(), "orderId" integer, CONSTRAINT "PK_875964353bf33d4d0841a07511d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "document" ADD CONSTRAINT "FK_b1f9bff811a7a8cb07f28192e76" FOREIGN KEY ("orderId") REFERENCES "order"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "whatsapp_log" ADD CONSTRAINT "FK_ebe6a386fd8e352954f830ba392" FOREIGN KEY ("orderId") REFERENCES "order"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "whatsapp_log" DROP CONSTRAINT "FK_ebe6a386fd8e352954f830ba392"`);
        await queryRunner.query(`ALTER TABLE "document" DROP CONSTRAINT "FK_b1f9bff811a7a8cb07f28192e76"`);
        await queryRunner.query(`DROP TABLE "whatsapp_log"`);
        await queryRunner.query(`DROP TABLE "document"`);
    }

}
