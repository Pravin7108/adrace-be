import { MigrationInterface, QueryRunner } from "typeorm";

export class CreatePasswordResets1798877067439 implements MigrationInterface {
    name = 'CreatePasswordResets1798877067439'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`password_resets\` (\`user_id\` uuid NOT NULL, \`token_hash\` char(64) NOT NULL, \`requested_at\` datetime(6) NOT NULL, \`expires_at\` datetime(6) NOT NULL, UNIQUE INDEX \`IDX_323290a9239ad3d397ad78018e\` (\`token_hash\`), PRIMARY KEY (\`user_id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`password_resets\` ADD CONSTRAINT \`FK_f7a4c3bc48f24df007936d217be\` FOREIGN KEY (\`user_id\`) REFERENCES \`user_table\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`password_resets\` DROP FOREIGN KEY \`FK_f7a4c3bc48f24df007936d217be\``);
        await queryRunner.query(`DROP INDEX \`IDX_323290a9239ad3d397ad78018e\` ON \`password_resets\``);
        await queryRunner.query(`DROP TABLE \`password_resets\``);
    }

}
