import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1770566791673 implements MigrationInterface {
    name = 'Migration1770566791673'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE \`users\`
            ADD \`tokenVersion\` int NOT NULL DEFAULT '0'
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE \`users\` DROP COLUMN \`tokenVersion\`
        `);
    }

}
