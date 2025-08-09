/*
  Warnings:

  - The `tobaccoConsumption` column on the `MedicalRecord` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `auditionR` column on the `Visit` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `auditionL` column on the `Visit` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `visionRWithoutCorrection` column on the `Visit` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `visionLWithoutCorrection` column on the `Visit` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `visionRWithCorrection` column on the `Visit` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `visionLWithCorrection` column on the `Visit` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the `Permission` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RolePermission` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `screeningTestId` to the `ClinicalExam` table without a default value. This is not possible if the table is not empty.
  - Made the column `bloodType` on table `MedicalRecord` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `updatedAt` to the `ScreeningTestResult` table without a default value. This is not possible if the table is not empty.
  - Added the required column `visitId` to the `ScreeningTestResult` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "RolePermission" DROP CONSTRAINT "RolePermission_permissionId_fkey";

-- DropForeignKey
ALTER TABLE "RolePermission" DROP CONSTRAINT "RolePermission_roleId_fkey";

-- DropForeignKey
ALTER TABLE "ScreeningTest" DROP CONSTRAINT "ScreeningTest_visitId_fkey";

-- AlterTable
ALTER TABLE "ClinicalExam" ADD COLUMN     "screeningTestId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "MedicalRecord" ADD COLUMN     "alcohol" TEXT,
ALTER COLUMN "bloodType" SET NOT NULL,
ALTER COLUMN "congenitalConditions" DROP NOT NULL,
ALTER COLUMN "congenitalConditions" DROP DEFAULT,
ALTER COLUMN "congenitalConditions" SET DATA TYPE TEXT,
ALTER COLUMN "generalDiseases" DROP NOT NULL,
ALTER COLUMN "generalDiseases" DROP DEFAULT,
ALTER COLUMN "generalDiseases" SET DATA TYPE TEXT,
ALTER COLUMN "surgeries" DROP NOT NULL,
ALTER COLUMN "surgeries" DROP DEFAULT,
ALTER COLUMN "surgeries" SET DATA TYPE TEXT,
ALTER COLUMN "drugAllergies" DROP NOT NULL,
ALTER COLUMN "drugAllergies" DROP DEFAULT,
ALTER COLUMN "drugAllergies" SET DATA TYPE TEXT,
DROP COLUMN "tobaccoConsumption",
ADD COLUMN     "tobaccoConsumption" TEXT[],
ALTER COLUMN "medications" DROP NOT NULL,
ALTER COLUMN "medications" DROP DEFAULT,
ALTER COLUMN "medications" SET DATA TYPE TEXT,
ALTER COLUMN "otherSubstances" DROP NOT NULL,
ALTER COLUMN "otherSubstances" DROP DEFAULT,
ALTER COLUMN "otherSubstances" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "ScreeningTestResult" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "visitId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Visit" DROP COLUMN "auditionR",
ADD COLUMN     "auditionR" DOUBLE PRECISION,
DROP COLUMN "auditionL",
ADD COLUMN     "auditionL" DOUBLE PRECISION,
DROP COLUMN "visionRWithoutCorrection",
ADD COLUMN     "visionRWithoutCorrection" DOUBLE PRECISION,
DROP COLUMN "visionLWithoutCorrection",
ADD COLUMN     "visionLWithoutCorrection" DOUBLE PRECISION,
DROP COLUMN "visionRWithCorrection",
ADD COLUMN     "visionRWithCorrection" DOUBLE PRECISION,
DROP COLUMN "visionLWithCorrection",
ADD COLUMN     "visionLWithCorrection" DOUBLE PRECISION,
ALTER COLUMN "respiratoryFunction" DROP NOT NULL,
ALTER COLUMN "respiratoryFunction" DROP DEFAULT,
ALTER COLUMN "respiratoryFunction" SET DATA TYPE TEXT,
ALTER COLUMN "circulatoryFunction" DROP NOT NULL,
ALTER COLUMN "circulatoryFunction" DROP DEFAULT,
ALTER COLUMN "circulatoryFunction" SET DATA TYPE TEXT,
ALTER COLUMN "motorFunction" DROP NOT NULL,
ALTER COLUMN "motorFunction" DROP DEFAULT,
ALTER COLUMN "motorFunction" SET DATA TYPE TEXT;

-- DropTable
DROP TABLE "Permission";

-- DropTable
DROP TABLE "RolePermission";

-- AddForeignKey
ALTER TABLE "ScreeningTestResult" ADD CONSTRAINT "ScreeningTestResult_visitId_fkey" FOREIGN KEY ("visitId") REFERENCES "Visit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClinicalExam" ADD CONSTRAINT "ClinicalExam_screeningTestId_fkey" FOREIGN KEY ("screeningTestId") REFERENCES "ScreeningTest"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
