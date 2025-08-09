/*
  Warnings:

  - A unique constraint covering the columns `[type1,visitId,type]` on the table `AdditionalTest` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[screeningTestId,visitId,type]` on the table `ClinicalExam` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[screeningTestId,visitId]` on the table `ScreeningTestResult` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "AdditionalTest_type1_visitId_type_key" ON "AdditionalTest"("type1", "visitId", "type");

-- CreateIndex
CREATE UNIQUE INDEX "ClinicalExam_screeningTestId_visitId_type_key" ON "ClinicalExam"("screeningTestId", "visitId", "type");

-- CreateIndex
CREATE UNIQUE INDEX "ScreeningTestResult_screeningTestId_visitId_key" ON "ScreeningTestResult"("screeningTestId", "visitId");
