/*
  Warnings:

  - Added the required column `updatedAt` to the `Visit` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "AdditionalTest" ALTER COLUMN "performed" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "Visit" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "date" SET DEFAULT CURRENT_TIMESTAMP;
