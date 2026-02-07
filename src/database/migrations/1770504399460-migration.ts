import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1770504399460 implements MigrationInterface {
    name = 'Migration1770504399460'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE \`blacklisted_tokens\` (
                \`id\` varchar(36) NOT NULL,
                \`jti\` varchar(255) NOT NULL,
                \`expiresAt\` timestamp NOT NULL,
                \`createdAt\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
                UNIQUE INDEX \`IDX_1be9ab854764a00c6a3e3ee910\` (\`jti\`),
                PRIMARY KEY (\`id\`)
            ) ENGINE = InnoDB
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP INDEX \`IDX_1be9ab854764a00c6a3e3ee910\` ON \`blacklisted_tokens\`
        `);
        await queryRunner.query(`
            DROP TABLE \`blacklisted_tokens\`
        `);
    }

}
