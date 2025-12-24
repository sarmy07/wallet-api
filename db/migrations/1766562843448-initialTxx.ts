import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialTxx1766562843448 implements MigrationInterface {
    name = 'InitialTxx1766562843448'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "transaction" ADD "relatedWalletId" character varying`);
        await queryRunner.query(`ALTER TABLE "transaction" ADD "createdAt" TIMESTAMP NOT NULL DEFAULT now()`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "transaction" DROP COLUMN "createdAt"`);
        await queryRunner.query(`ALTER TABLE "transaction" DROP COLUMN "relatedWalletId"`);
    }

}
