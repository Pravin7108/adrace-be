import { MigrationInterface, QueryRunner } from "typeorm";

export class MakeCompanyNameOptional1798876783954 implements MigrationInterface {
    name = 'MakeCompanyNameOptional1798876783954'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`user_table\` CHANGE \`company_name\` \`company_name\` varchar(150) NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`user_table\` CHANGE \`company_name\` \`company_name\` varchar(150) NOT NULL`);
    }

}
