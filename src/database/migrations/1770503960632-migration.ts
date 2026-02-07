import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1770503960632 implements MigrationInterface {
    name = 'Migration1770503960632'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE \`refresh_tokens\` (
                \`id\` varchar(36) NOT NULL,
                \`jti\` varchar(255) NOT NULL,
                \`deviceId\` varchar(255) NOT NULL,
                \`userId\` varchar(255) NOT NULL,
                \`expiresAt\` timestamp NOT NULL,
                \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                UNIQUE INDEX \`IDX_8b2a6674489976688463b1abd2\` (\`userId\`, \`deviceId\`),
                UNIQUE INDEX \`IDX_f3752400c98d5c0b3dca54d66d\` (\`jti\`),
                PRIMARY KEY (\`id\`)
            ) ENGINE = InnoDB
        `);
        await queryRunner.query(`
            CREATE TABLE \`users\` (
                \`id\` varchar(36) NOT NULL,
                \`password\` varchar(255) NOT NULL,
                \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                \`updatedAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
                PRIMARY KEY (\`id\`)
            ) ENGINE = InnoDB
        `);
        await queryRunner.query(`
            ALTER TABLE \`refresh_tokens\`
            ADD CONSTRAINT \`FK_610102b60fea1455310ccd299de\` FOREIGN KEY (\`userId\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE \`refresh_tokens\` DROP FOREIGN KEY \`FK_610102b60fea1455310ccd299de\`
        `);
        await queryRunner.query(`
            DROP TABLE \`users\`
        `);
        await queryRunner.query(`
            DROP INDEX \`IDX_f3752400c98d5c0b3dca54d66d\` ON \`refresh_tokens\`
        `);
        await queryRunner.query(`
            DROP INDEX \`IDX_8b2a6674489976688463b1abd2\` ON \`refresh_tokens\`
        `);
        await queryRunner.query(`
            DROP TABLE \`refresh_tokens\`
        `);
    }

}
