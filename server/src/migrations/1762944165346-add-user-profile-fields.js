/**
 * @typedef {import('typeorm').MigrationInterface} MigrationInterface
 * @typedef {import('typeorm').QueryRunner} QueryRunner
 */

/**
 * @class
 * @implements {MigrationInterface}
 */
module.exports = class AddUserProfileFields1762944165346 {
    name = 'AddUserProfileFields1762944165346'

    /**
     * @param {QueryRunner} queryRunner
     */
    async up(queryRunner) {
        await queryRunner.query(`ALTER TABLE "users" ADD "privacyConsent" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`CREATE TYPE "public"."users_gender_enum" AS ENUM('male', 'female', 'other', 'undisclosed')`);
        await queryRunner.query(`ALTER TABLE "users" ADD "gender" "public"."users_gender_enum"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "occupation" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "emergencyContactName" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "emergencyContactPhone" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "hmoProvider" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "hmoNumber" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "allergies" jsonb`);
        await queryRunner.query(`ALTER TABLE "users" ADD "familyMedicalHistory" jsonb`);
        await queryRunner.query(`ALTER TABLE "users" ADD "pastMedicalHistory" jsonb`);
        await queryRunner.query(`CREATE TYPE "public"."users_identificationtype_enum" AS ENUM('national_id', 'driver_license', 'passport', 'other')`);
        await queryRunner.query(`ALTER TABLE "users" ADD "identificationType" "public"."users_identificationtype_enum"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "identificationNumber" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "identificationDocumentUrl" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD "primaryPhysicianId" uuid`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "FK_1dca731a1232e37b720ec0df54e" FOREIGN KEY ("primaryPhysicianId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    /**
     * @param {QueryRunner} queryRunner
     */
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_1dca731a1232e37b720ec0df54e"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "primaryPhysicianId"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "identificationDocumentUrl"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "identificationNumber"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "identificationType"`);
        await queryRunner.query(`DROP TYPE "public"."users_identificationtype_enum"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "pastMedicalHistory"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "familyMedicalHistory"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "allergies"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "hmoNumber"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "hmoProvider"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "emergencyContactPhone"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "emergencyContactName"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "occupation"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "gender"`);
        await queryRunner.query(`DROP TYPE "public"."users_gender_enum"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "privacyConsent"`);
    }
}
