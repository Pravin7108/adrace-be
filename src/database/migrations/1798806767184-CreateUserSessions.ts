import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateUserSessions1798806767184 implements MigrationInterface {
    name = 'CreateUserSessions1798806767184'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`user_sessions\` (\`id\` uuid NOT NULL, \`user_id\` uuid NOT NULL, \`device_id\` uuid NULL, \`user_agent\` varchar(255) NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`expires_at\` datetime(6) NOT NULL, \`revoked_at\` datetime(6) NULL, INDEX \`IDX_e9658e959c490b0a634dfc5478\` (\`user_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`user_sessions\` ADD CONSTRAINT \`FK_e9658e959c490b0a634dfc54783\` FOREIGN KEY (\`user_id\`) REFERENCES \`user_table\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`user_sessions\` DROP FOREIGN KEY \`FK_e9658e959c490b0a634dfc54783\``);
        await queryRunner.query(`DROP INDEX \`IDX_e9658e959c490b0a634dfc5478\` ON \`user_sessions\``);
        await queryRunner.query(`DROP TABLE \`user_sessions\``);
    }

}
