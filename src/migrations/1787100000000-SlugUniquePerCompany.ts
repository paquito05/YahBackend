import { MigrationInterface, QueryRunner } from "typeorm";

export class SlugUniquePerCompany1787100000000 implements MigrationInterface {
    name = 'SlugUniquePerCompany1787100000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Drop old global unique constraints on slug columns
        const tables = ['categories', 'products', 'subcategories'];
        for (const table of tables) {
            const result: any[] = await queryRunner.query(`
                SELECT conname FROM pg_constraint
                WHERE conrelid = '"${table}"'::regclass
                  AND contype = 'u'
                  AND array_length(conkey, 1) = 1
            `);
            for (const row of result) {
                await queryRunner.query(`ALTER TABLE "${table}" DROP CONSTRAINT "${row.conname}"`);
            }
        }

        // Create composite unique indexes
        await queryRunner.query(
            `CREATE UNIQUE INDEX "unique_category_slug_company" ON "categories" ("slug", "companyId")`
        );
        await queryRunner.query(
            `CREATE UNIQUE INDEX "unique_product_slug_company" ON "products" ("slug", "companyId")`
        );
        await queryRunner.query(
            `CREATE UNIQUE INDEX "unique_subcategory_slug_category" ON "subcategories" ("slug", "categoryId")`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop composite unique indexes
        await queryRunner.query(`DROP INDEX "unique_category_slug_company"`);
        await queryRunner.query(`DROP INDEX "unique_product_slug_company"`);
        await queryRunner.query(`DROP INDEX "unique_subcategory_slug_category"`);

        // Restore old global unique constraints
        await queryRunner.query(`ALTER TABLE "categories" ADD CONSTRAINT "UQ_categories_slug" UNIQUE ("slug")`);
        await queryRunner.query(`ALTER TABLE "products" ADD CONSTRAINT "UQ_products_slug" UNIQUE ("slug")`);
        await queryRunner.query(`ALTER TABLE "subcategories" ADD CONSTRAINT "UQ_subcategories_slug" UNIQUE ("slug")`);
    }
}
