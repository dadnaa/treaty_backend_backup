-- CreateEnum
CREATE TYPE "TobaccoType" AS ENUM ('SMOKING', 'CHEWING_TOBACCO', 'SNUFF_INHALED_TOBACCO', 'FORMER_SMOKER', 'NONE');

-- CreateEnum
CREATE TYPE "FamilySituation" AS ENUM ('SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED');

-- CreateEnum
CREATE TYPE "CategoryType" AS ENUM ('ENSEIGNANT', 'ETUDIANT', 'FONCTIONNAIRE');

-- CreateEnum
CREATE TYPE "ReasonsForConsultation" AS ENUM ('Medical_Opinion', 'Hospitalization', 'Specific_Treatment');

-- CreateEnum
CREATE TYPE "AdditionalTestType" AS ENUM ('RADIOLOGIQUES', 'BIOLOGIQUES', 'SANGUINS', 'URINAIRES', 'Viral_Hepatitis', 'AUTRES', 'HEPATITES_VIRALES', 'SYPHILIS', 'HIV', 'None');

-- CreateEnum
CREATE TYPE "ClinicalExamType" AS ENUM ('PULSE', 'BLOOD_PRESSURE', 'CYANOSIS', 'TEETH_CAVITY', 'GUM_DISEASE', 'LIVER', 'ABDOMEN', 'HERNIA', 'OTHERS', 'TESTICLES', 'BREASTS', 'RECTAL_EXAM', 'VAGINAL_EXAM', 'TREMOR', 'REFLEXES', 'ROMBERG_TEST', 'COORDINATION', 'SENSITIVITY', 'MOTOR_SKILLS', 'ROTATIONS', 'ACHILLES_REFLEX', 'OCULAR_REFLEX', 'PETECHIAE', 'PURPURA', 'SPLEEN', 'LYMPH_NODES', 'CERVICAL', 'SUBAXILLARY', 'INGUINAL', 'SUBCLAVICULAR', 'THYROID', 'MAMMARY_GLANDS');

-- CreateEnum
CREATE TYPE "ScreeningType" AS ENUM ('Mucous_skin', 'Ophthalmology', 'E_N_T', 'Locomotor_system', 'Respiratory_system', 'Cardiovascular_system', 'Digestive_System', 'Urinary_System', 'Neurological', 'Hematological', 'ENDOCRINOLOGIE', 'PROFIL_PSYCHOLOGIQUE');

-- CreateEnum
CREATE TYPE "ScreeningSymptom" AS ENUM ('No_Issues', 'Skin_conditions', 'Tearing', 'Eye_pain', 'Spots_in_front_of_the_eyes', 'Wheezing', 'Recurrent_tonsillitis', 'Nosebleeds', 'Runny_nose', 'Muscle_pain', 'Joint_pain', 'Vertebral_pain', 'Neurological_issues', 'Cough', 'Nighttime_shortness_of_breath', 'Daytime_shortness_of_breath', 'Sputum_production', 'Chest_pain', 'Others', 'Palpitations', 'Pain_swelling', 'While_walking', 'At_rest', 'During_exertion', 'Persistent', 'Appetite', 'Transit', 'Stool', 'Vomiting', 'Heartburn', 'Rectal_bleeding', 'Abdominal_pain', 'Pollakiuria', 'Dysuria', 'Banaturia', 'BALURES_MICTIONNELLES', 'Urinary_dribbling', 'Kidney_colic', 'Regular_cycles', 'Sleep', 'Headaches', 'Dizziness', 'Fear_of_heights', 'Loss_of_consciousness', 'Paresis', 'Paresthesia', 'Bruises', 'Tendency_to_hemorrhages', 'Family_obesity', 'Family_thinness', 'ANXIETE', 'DEPRESSION', 'ADDICTIONS', 'PENSEES_SUICIDAIRES', 'COMPORTEMENT_SOCIAL', 'MEMOIRE_CONCENTRATION', 'HALLUCINATIONS_DELIRES');

-- CreateEnum
CREATE TYPE "AccountStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateTable
CREATE TABLE "User" (
    "matricule" BIGINT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "photo" TEXT,
    "dateOfBirth" TIMESTAMP(3) NOT NULL,
    "placeOfBirth" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "roleName" TEXT NOT NULL,
    "accountStatus" "AccountStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("matricule")
);

-- CreateTable
CREATE TABLE "Doctor" (
    "matricule" BIGINT NOT NULL,
    "specialization" TEXT NOT NULL,
    "yearsOfExperience" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Doctor_pkey" PRIMARY KEY ("matricule")
);

-- CreateTable
CREATE TABLE "WorkSchedule" (
    "id" SERIAL NOT NULL,
    "doctorId" BIGINT NOT NULL,
    "dayOfWeek" TEXT NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkSchedule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Patient" (
    "matricule" BIGINT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Patient_pkey" PRIMARY KEY ("matricule")
);

-- CreateTable
CREATE TABLE "MedicalRecord" (
    "matricule" BIGINT NOT NULL,
    "bloodType" TEXT,
    "socialSecurityNumber" TEXT,
    "category" "CategoryType",
    "hasCongenitalConditions" BOOLEAN NOT NULL DEFAULT false,
    "congenitalConditions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "hasGeneralDiseases" BOOLEAN NOT NULL DEFAULT false,
    "generalDiseases" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "hasSurgeries" BOOLEAN NOT NULL DEFAULT false,
    "surgeries" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "hasDrugAllergies" BOOLEAN NOT NULL DEFAULT false,
    "drugAllergies" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "familySituation" "FamilySituation",
    "tobaccoConsumption" "TobaccoType",
    "numberOfCigarettesPerDay" INTEGER,
    "ageOfFirstUseSmoking" INTEGER,
    "ageOfFirstUseChewing" INTEGER,
    "ageOfFirstUseSnuff" INTEGER,
    "numberOfBoxesPerDayChewing" INTEGER,
    "numberOfBoxesPerDaySnuff" INTEGER,
    "exposurePeriod" INTEGER,
    "consumesAlcohol" BOOLEAN,
    "hasMedications" BOOLEAN NOT NULL DEFAULT false,
    "medications" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "hasOtherSubstances" BOOLEAN NOT NULL DEFAULT false,
    "otherSubstances" TEXT[] DEFAULT ARRAY[]::TEXT[],

    CONSTRAINT "MedicalRecord_pkey" PRIMARY KEY ("matricule")
);

-- CreateTable
CREATE TABLE "Visit" (
    "id" SERIAL NOT NULL,
    "medicalRecordId" BIGINT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "doctor" TEXT NOT NULL,
    "weight" DOUBLE PRECISION,
    "height" DOUBLE PRECISION,
    "auditionR" INTEGER,
    "auditionL" INTEGER,
    "visionRWithoutCorrection" INTEGER,
    "visionLWithoutCorrection" INTEGER,
    "visionRWithCorrection" INTEGER,
    "visionLWithCorrection" INTEGER,
    "fitnessAptitude" BOOLEAN,
    "fitnessReasons" TEXT,
    "consultationPerformed" BOOLEAN,
    "specialist" TEXT,
    "ReasonsForConsultation" "ReasonsForConsultation",
    "response" TEXT,
    "respiratoryFunction" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "circulatoryFunction" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "motorFunction" TEXT[] DEFAULT ARRAY[]::TEXT[],

    CONSTRAINT "Visit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScreeningTest" (
    "id" SERIAL NOT NULL,
    "visitId" INTEGER NOT NULL,
    "type" "ScreeningType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScreeningTest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScreeningTestResult" (
    "id" SERIAL NOT NULL,
    "screeningTestId" INTEGER NOT NULL,
    "symptom" "ScreeningSymptom"[],
    "specification" TEXT,

    CONSTRAINT "ScreeningTestResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdditionalTest" (
    "id" SERIAL NOT NULL,
    "visitId" INTEGER NOT NULL,
    "type" "AdditionalTestType" NOT NULL,
    "performed" BOOLEAN,
    "type1" TEXT,
    "result" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdditionalTest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClinicalExam" (
    "id" SERIAL NOT NULL,
    "visitId" INTEGER NOT NULL,
    "type" "ClinicalExamType" NOT NULL,
    "result" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ClinicalExam_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudentPatient" (
    "matricule" BIGINT NOT NULL,
    "yearOfStudy" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudentPatient_pkey" PRIMARY KEY ("matricule")
);

-- CreateTable
CREATE TABLE "EmployeePatient" (
    "matricule" BIGINT NOT NULL,
    "jobTitle" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EmployeePatient_pkey" PRIMARY KEY ("matricule")
);

-- CreateTable
CREATE TABLE "Permission" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Role" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RolePermission" (
    "roleId" INTEGER NOT NULL,
    "permissionId" INTEGER NOT NULL,

    CONSTRAINT "RolePermission_pkey" PRIMARY KEY ("roleId","permissionId")
);

-- CreateTable
CREATE TABLE "PasswordReset" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PasswordReset_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_phoneNumber_key" ON "User"("phoneNumber");

-- CreateIndex
CREATE UNIQUE INDEX "WorkSchedule_doctorId_key" ON "WorkSchedule"("doctorId");

-- CreateIndex
CREATE UNIQUE INDEX "Permission_name_key" ON "Permission"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Role_name_key" ON "Role"("name");

-- CreateIndex
CREATE UNIQUE INDEX "PasswordReset_email_key" ON "PasswordReset"("email");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_roleName_fkey" FOREIGN KEY ("roleName") REFERENCES "Role"("name") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Doctor" ADD CONSTRAINT "Doctor_matricule_fkey" FOREIGN KEY ("matricule") REFERENCES "User"("matricule") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkSchedule" ADD CONSTRAINT "WorkSchedule_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "Doctor"("matricule") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Patient" ADD CONSTRAINT "Patient_matricule_fkey" FOREIGN KEY ("matricule") REFERENCES "User"("matricule") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MedicalRecord" ADD CONSTRAINT "MedicalRecord_matricule_fkey" FOREIGN KEY ("matricule") REFERENCES "Patient"("matricule") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Visit" ADD CONSTRAINT "Visit_medicalRecordId_fkey" FOREIGN KEY ("medicalRecordId") REFERENCES "MedicalRecord"("matricule") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScreeningTest" ADD CONSTRAINT "ScreeningTest_visitId_fkey" FOREIGN KEY ("visitId") REFERENCES "Visit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScreeningTestResult" ADD CONSTRAINT "ScreeningTestResult_screeningTestId_fkey" FOREIGN KEY ("screeningTestId") REFERENCES "ScreeningTest"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdditionalTest" ADD CONSTRAINT "AdditionalTest_visitId_fkey" FOREIGN KEY ("visitId") REFERENCES "Visit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClinicalExam" ADD CONSTRAINT "ClinicalExam_visitId_fkey" FOREIGN KEY ("visitId") REFERENCES "Visit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentPatient" ADD CONSTRAINT "StudentPatient_matricule_fkey" FOREIGN KEY ("matricule") REFERENCES "Patient"("matricule") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmployeePatient" ADD CONSTRAINT "EmployeePatient_matricule_fkey" FOREIGN KEY ("matricule") REFERENCES "Patient"("matricule") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "Permission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
