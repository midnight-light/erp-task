import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1770579697461 implements MigrationInterface {
    name = 'Migration1770579697461'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE \`files\` (
                \`id\` varchar(36) NOT NULL,
                \`originalName\` varchar(255) NOT NULL,
                \`extension\` varchar(50) NOT NULL,
                \`mimeType\` varchar(255) NOT NULL,
                \`size\` bigint NOT NULL,
                \`path\` varchar(500) NOT NULL,
                \`userId\` varchar(255) NOT NULL,
                \`uploadedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                INDEX \`IDX_7e7425b17f9e707331e9a6c733\` (\`userId\`),
                PRIMARY KEY (\`id\`)
            ) ENGINE = InnoDB
        `);
        await queryRunner.query(`
            ALTER TABLE \`files\`
            ADD CONSTRAINT \`FK_7e7425b17f9e707331e9a6c7335\` FOREIGN KEY (\`userId\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE \`files\` DROP FOREIGN KEY \`FK_7e7425b17f9e707331e9a6c7335\`
        `);
        await queryRunner.query(`
            DROP INDEX \`IDX_7e7425b17f9e707331e9a6c733\` ON \`files\`
        `);
        await queryRunner.query(`
            DROP TABLE \`files\`
        `);
    }

}
