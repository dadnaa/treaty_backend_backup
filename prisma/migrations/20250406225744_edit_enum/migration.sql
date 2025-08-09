/*
  Warnings:

  - The values [Mucous_skin,E_N_T,Locomotor_system,Respiratory_system,Cardiovascular_system,Digestive_System,Urinary_System,Neurological,ENDOCRINOLOGIE,PROFIL_PSYCHOLOGIQUE] on the enum `ScreeningType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ScreeningType_new" AS ENUM ('SkinMucous', 'Ophthalmology', 'ENT', 'Locomotor', 'Respiratory', 'Cardiovascular', 'Digestive', 'Urinary', 'Hematological', 'Endocrine', 'Psychological');
ALTER TABLE "ScreeningTest" ALTER COLUMN "type" TYPE "ScreeningType_new" USING ("type"::text::"ScreeningType_new");
ALTER TYPE "ScreeningType" RENAME TO "ScreeningType_old";
ALTER TYPE "ScreeningType_new" RENAME TO "ScreeningType";
DROP TYPE "ScreeningType_old";
COMMIT;
