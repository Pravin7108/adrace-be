import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateUserTable1798803744010 implements MigrationInterface {
    name = 'CreateUserTable1798803744010'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`user_table\` (\`id\` uuid NOT NULL, \`name\` varchar(100) NOT NULL, \`email\` varchar(254) NOT NULL, \`country_code\` varchar(4) NOT NULL, \`phone_number\` varchar(14) NOT NULL, \`company_name\` varchar(150) NOT NULL, \`password_hash\` varchar(100) NOT NULL, \`role\` enum ('runner') NOT NULL DEFAULT 'runner', \`status\` enum ('ACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE', \`number_of_sessions\` int UNSIGNED NOT NULL DEFAULT '0', \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`last_updated\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_517f1a649ad49fa1435e54b0d5\` (\`email\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_517f1a649ad49fa1435e54b0d5\` ON \`user_table\``);
        await queryRunner.query(`DROP TABLE \`user_table\``);
    }

}
