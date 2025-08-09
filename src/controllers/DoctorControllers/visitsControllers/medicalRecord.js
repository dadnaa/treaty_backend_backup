const { PrismaClient } = require('@prisma/client');
const { handleSubTests } = require('./visitController');
const { uploadFiles} = require('../../../middlewares/multerMiddleware');
const { file } = require('../../../../config/prismaClient');
const prisma = new PrismaClient();

const updateMedicalRecord = async (req, res) => {
  
  const receivedData = JSON.parse(req.body.data);
 
  const filesArray = [];
console.log("Received files:", req.files);
  for (const file of req.files) {
    const match = file.fieldname.match(/^file\[(.+?)\]\[(.+?)\]$/);
    if (match) {
      const performed = match[1];
      const id = match[2];
  
      const metadataKey = `file[${performed}][${id}]_metadata`;
      let metadata = {};
  
      try {
        if (req.body[metadataKey]) {
          metadata = JSON.parse(req.body[metadataKey]);
        }
      } catch (err) {
        console.error("❌ Failed to parse metadata:", err.message);
      }
  
      // ⬆️ Upload file to Cloudinary
      let fileUrl = '';
      try {
        const uniqueFileName = `test/${Date.now()}-${file.originalname}`;

       await uploadFiles(file.buffer,"treaty",uniqueFileName,file.mimetype);
 

     fileUrl=`https://hzncribglsfchiskzplu.supabase.co/storage/v1/object/public/files/${uniqueFileName}`
      } catch (err) {
        console.error("❌ upload failed:", err.message);
      }
  
      filesArray.push({
        performed,
        
        file:fileUrl, 
        ...metadata,   
      });
    }
  }


console.log("Received files:", filesArray);
  console.log("Received data for medical record:", receivedData);

  try {
    console.log("Checking medical record for patient:", receivedData.patientId);

    // First, check if the medical record already exists
    const existingRecord = await prisma.MedicalRecords.findFirst({
      where: {  matricule: BigInt(receivedData.patientId )}
    });

    if (!existingRecord) {
      console.log("Medical record not found.");
      return res.status(404).json({ error: "Medical record not found." });
    }

    console.log("Medical record found, updating...");

    // Step 1: Update the MedicalRecords
    await prisma.MedicalRecords.update({
      where: { matricule: parseInt(receivedData.patientId) },
      data: {
        bloodType: receivedData.bloodType,
        category: receivedData.category,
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

    // Step 2: Update or Create Visit records associated with the medical record
    for (const visit of receivedData.visit) {
      // Check if the visit already exists
      const existingVisit = await prisma.visit.findUnique({
        where: {
          id: parseInt(visit.id),
        },
      });
      let visitId;
      if (!existingVisit) {
        // If visit does not exist, create a new visit
        const createdVisit = await prisma.visit.create({
          data: {
            medicalRecordId: receivedData.patientId,
            date: new Date(), // Set current date for the visit
            doctor: toString(req.body?.matricule) || "112444678", // Default to static doctor
            weight: parseFloat(visit.weight),
            height: parseFloat(visit.height),
            consultationPerformed: visit.consultationPerformed === "true", // Convert to boolean
            specialist: visit.specialist,
            ReasonsForConsultation: visit.ReasonsForConsultation,
            response: visit.response,
            respiratoryFunction: visit.respiratoryFunction,
            circulatoryFunction: visit.circulatoryFunction,
            motorFunction: visit.motorFunction,
            auditionR: parseFloat(visit.auditionR),
        auditionL: parseFloat(visit.auditionL),
        visionRWithoutCorrection: parseFloat(visit.visionRWithoutCorrection) ,
        visionLWithoutCorrection: parseFloat(visit.visionLWithoutCorrection),
        visionRWithCorrection: parseFloat(visit.visionRWithCorrection),
        visionLWithCorrection: parseFloat(visit.visionLWithCorrection),
        fitnessAptitude: visit.fitnessAptitude=== "true",
        fitnessReasons: visit.fitnessReasons,             
          }
        });
      visitId = createdVisit.id;
        console.log("Visit created successfully with ID:", createdVisit.id);
      } else {
        // If visit exists, update it
        const updatedVisit = await prisma.visit.update({
          where: {
            id: existingVisit.id,
          },
          data: {
            date: visit.date ? new Date(visit.date) : existingVisit.date,
            weight: parseFloat(visit.weight),
            height: parseFloat(visit.height),
            consultationPerformed: visit.consultationPerformed === "true", // Convert to boolean
            specialist: visit.specialist,
            ReasonsForConsultation: visit.ReasonsForConsultation,
            response: visit.response,
            respiratoryFunction: visit.respiratoryFunction,
            circulatoryFunction: visit.circulatoryFunction,
            motorFunction: visit.motorFunction,
            auditionR: parseFloat(visit.auditionR),
        auditionL: parseFloat(visit.auditionL),
        visionRWithoutCorrection: parseFloat(visit.visionRWithoutCorrection) ,
        visionLWithoutCorrection: parseFloat(visit.visionLWithoutCorrection),
        visionRWithCorrection: parseFloat(visit.visionRWithCorrection),
        visionLWithCorrection: parseFloat(visit.visionLWithCorrection),
        fitnessAptitude: visit.fitnessAptitude=== "true",
        fitnessReasons: visit.fitnessReasons,
          }
        });
        visitId = updatedVisit.id;
        console.log("Visit updated successfully with ID:", updatedVisit.id);
      }
handleSubTests(visit, visitId,filesArray);
      // Step 3: Update related ScreeningTest, ClinicalExam, and AdditionalTest records
      // For ScreeningTest results
    /*  if (visit.screeningTestResults) {
        if (!('symptom' !== undefined)) continue;

        for (const testResult of visit.screeningTestResults) {
          if (!(testResult.symptom !== undefined)) continue;
          const existingScreeningTest = await prisma.screeningTestResult.findUnique({
            where: {
                screeningTestId_visitId: {
              screeningTestId: testResult.screeningTestId,
              visitId: visitId},
            },
           
          });

          if (existingScreeningTest) {
            await prisma.screeningTestResult.update({
              where: {
                id: existingScreeningTest.id,
              },
              data: {
                symptom: Array.isArray(testResult.symptom) ? testResult.symptom : [testResult.symptom],
                specification: testResult.specification,
              },
            });
            console.log("Screening test updated.");
          } else {
            await prisma.screeningTestResult.create({
              data: {
                screeningTestId: testResult.screeningTestId,
                symptom: Array.isArray(testResult.symptom) ? testResult.symptom : [testResult.symptom],
                specification: testResult.specification,
                visitId: visitId,
              }
            });
            console.log("Screening test created.");
          }
        }
      }

      // For Clinical Exams
      if (visit.clinicalExams) {
        for (const exam of visit.clinicalExams) {
          if (!( exam.result!== '')) continue;
          const existingExam = await prisma.clinicalExam.findUnique({
            where: {
                screeningTestId_visitId_type:{
              screeningTestId: exam.screeningTestId,
              visitId: visitId,
              type: exam.type}
            },
          });

          if (existingExam) {
            await prisma.clinicalExam.update({
              where: {
                id: existingExam.id,
              },
              data: {
                
                result: exam.result,
              },
            });
            console.log("Clinical exam updated.");
          } else {
            await prisma.clinicalExam.create({
              data: {
                screeningTestId: exam.screeningTestId,
                type: exam.type,
                result: exam.result,
                visitId: visitId,
              }
            });
            console.log("Clinical exam created.");
          }
        }
      }

      // For Additional Tests
      if (visit.additionalTests) {
        for (const test of visit.additionalTests) {
          if ((test.performed==='')||( (test.type1==='')&&(test.result==''))) continue;
          const existingTest = await prisma.additionalTest.findUnique({
            where: {
                type1_visitId_type:{
                    type1: test.type1,
                    visitId: visitId,
                    type: test.type},
                  
            },
          });

          if (existingTest) {
            await prisma.additionalTest.update({
              where: {
                id: existingTest.id,
                
              },
              data: {
                
                performed: test.performed, 
                type1: test.type1,
                result: test.result,
              },
            });
            console.log("Additional test updated.");
          } else {
            await prisma.additionalTest.create({
              data: {
                type: test.type,
                performed: test.performed, // Convert to boolean
                type1: test.type1,
                result: test.result,
                visitId: visitId,
              }
            });
            console.log("Additional test created.");
          }
        }
      }*/
    }

    res.status(200).json({ message: "Medical record, visits, and related tests created or updated successfully." });
  } catch (error) {
    console.error("Error during medical record, visit, or test creation:", error);
    res.status(500).json({ error: "Error creating or updating the medical record, visits, or tests." });
  }
};
const getAllMedicalRecords = async(req, res) => {
  try {
    console.log("Fetching medical records for user ID:", req.body.userId);
        const record = await prisma.MedicalRecords.findFirst({
          where: {
            matricule: BigInt(req.body.userId),
          },
          include: {
           
            
              visits: {
                take: 1, // ✅ Only get the latest updated visit
                orderBy: {
                  updatedAt: 'desc', // ✅ Latest updated first
                },
              include: {
                ScreeningTestResult: {
                  include: {
                    screeningTest: true,
                    // This is necessary if symptom is a relation, otherwise remove
                  },
                },
                clinicalExams: {
                  include: {
                    screeningTest: true,
                  },
                },
                additionalTests: {include:{file:true}}
              },
            },
          },
        });
      
       
      
    res.status(200).json(record);
  } catch (error) {
    console.error("Error fetching medical records:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports ={updateMedicalRecord,getAllMedicalRecords};
