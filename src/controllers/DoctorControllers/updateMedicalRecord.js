/*const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const CreateMedicalRecord = async (req, res) => {
  const receivedData = req.body;
  console.log("Received data for medical record:", receivedData);

  try {
    console.log("Checking medical record for patient:", receivedData.patientId);

    // First, check if the medical record already exists
    const existingRecord = await prisma.medicalRecord.findUnique({
      where: { userId: receivedData.patientId }
    });

    if (!existingRecord) {
      console.log("Medical record not found.");
      return res.status(404).json({ error: "Medical record not found." });
    }

    console.log("Medical record found, updating...");

    // Step 1: Create or update the MedicalRecord
    await prisma.medicalRecord.update({
      where: { userId: receivedData.patientId },
      data: {
        bloodType: receivedData.bloodType,
        category: receivedData.category.toUpperCase(),
        familySituation: receivedData.familySituation,
        socialSecurityNumber: receivedData.socialSecurityNumber,
        tobaccoConsumption: receivedData.tobaccoConsumption,
        numberOfCigarettesPerDay: parseInt(receivedData.numberOfCigarettesPerDay, 10),
        ageOfFirstUseSmoking: parseInt(receivedData.ageOfFirstUseSmoking, 10),
        ageOfFirstUseChewing: parseInt(receivedData.ageOfFirstUseChewing, 10),
        exposurePeriod: parseInt(receivedData.exposurePeriod, 10),
        consumesAlcohol: receivedData.consumesAlcohol === "true",
        alcohol: receivedData.alcohol,
        hasMedications: receivedData.hasMedications === "true",
        medications: receivedData.medications,
        hasOtherSubstances: receivedData.hasOtherSubstances === "true",
        hasCongenitalConditions: receivedData.hasCongenitalConditions === "true",
        congenitalConditions: receivedData.congenitalConditions,
        hasGeneralDiseases: receivedData.hasGeneralDiseases === "true",
        generalDiseases: receivedData.generalDiseases,
        hasSurgeries: receivedData.hasSurgeries === "true",
        surgeries: receivedData.surgeries,
        hasDrugAllergies: receivedData.hasDrugAllergies === "true",
        drugAllergies: receivedData.drugAllergies,
      }
    });

    console.log("Medical record updated successfully.");

    // Step 2: Create Visit records associated with the medical record
    const visits = receivedData.visit.map(visit => ({
      date: new Date(), // Set current date for the visit
      doctor: visit.doctor || "khouloud", // Assuming static doctor for now
      weight: parseFloat(visit.weight),
      height: parseFloat(visit.height),
      consultationPerformed: visit.consultationPerformed === "true", // Convert to boolean
      specialist: visit.specialist,
      ReasonsForConsultation: visit.ReasonsForConsultation,
      response: visit.response,
      respiratoryFunction: visit.respiratoryFunction,
      circulatoryFunction: visit.circulatoryFunction,
      motorFunction: visit.motorFunction,
    }));

    // Create the visit records and link them to the medical record
     const createdVisit = await prisma.visit.create({
      data: {
        medicalRecordId: receivedData.patientId,
        ...visits[0], 
      }
    });

    console.log("Visits created successfully.");

    // Step 3: Create ScreeningTest, ClinicalExam, and AdditionalTest records
    for (const visit of receivedData.visit) {
      // Create ScreeningTests
      const screeningTests = visit.screeningTestResults.map(testResult => ({
        screeningTestId: testResult.screeningTestId,
        symptom: testResult.symptom,
        specification: testResult.specification,
        visitId:createdVisit.id // assuming the first created visit is used
      }));

      await prisma.screeningTestResult.createMany({
        data: screeningTests
      });

      console.log("Screening tests created successfully.");

      // Create ClinicalExams
      const clinicalExams = visit.clinicalExams.filter(exam => exam.type.trim() !== "" && exam.result.trim() !== "")
        .map(exam => ({
          screeningTestId: exam.screeningTestId,
          type: exam.type,
          result: exam.result,
          visitId:createdVisit.id
        }));

      await prisma.clinicalExam.createMany({
        data: clinicalExams
      });

      console.log("Clinical exams created successfully.");

      // Create AdditionalTests
      const additionalTests = visit.additionalTests.filter(test => test.type1.trim() !== "" && test.result.trim() !== "")
        .map(test => ({
          type: test.type,
          performed: test.performed , // Convert to boolean
          type1: test.type1,
          result: test.result,
          visitId:createdVisit.id
        }));

      await prisma.additionalTest.createMany({
        data: additionalTests
      });

      console.log("Additional tests created successfully.");
    }

    res.status(200).json({ message: "Medical record, visits, and related tests created successfully." });

  } catch (error) {
    console.error("Error during medical record, visit, or test creation:", error);
    res.status(500).json({ error: "Error creating or updating the medical record, visits, or tests." });
  }
};

module.exports =  CreateMedicalRecord ;
// module.exports = { CreateMedicalRecord, updateMedicalRecord };*/