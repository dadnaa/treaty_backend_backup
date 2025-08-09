const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const{uploadFiles} = require("../../../middlewares/multerMiddleware");

const createVisit = async (req, res) => {
  const doctor=req.user?.matricule||"112444678";
  const doctorId = parseInt(doctor);
  const data = JSON.parse(req.body.data);
  const visitEntry = data.visit[0];
  const patientId = data.patientId;
  const ordonnanceFile = req.files.find(file => file.fieldname === 'ordonnance');

  // Upload ordonnance
  let ordonnanceUrl = '';
  if (ordonnanceFile) {
    const uniqueFileName = `${Date.now()}-${ordonnanceFile.originalname}`;

    const result = await uploadFiles(ordonnanceFile.buffer,uniqueFileName,ordonnanceFile.mimetype);
    ordonnanceUrl =`https://hzncribglsfchiskzplu.supabase.co/storage/v1/object/public/files/${uniqueFileName}`;
  }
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
      
      file:fileUrl, // ✅ URL instead of file buffer
      ...metadata,   // Includes: date, place, result, etc.
    });
  }
}

console.log("Received files:", filesArray);

  try {
    let visitDate = new Date(); // Default date is now
    let rdvId;

    if (data.RDVId) {
      // Use existing RDV
      const rdv = await prisma.RDV.findUnique({
        where: { id: parseInt(data.RDVId) },
      });

      if (rdv) {
        visitDate = new Date(rdv.date);
        rdvId = rdv.id;
        await prisma.RDV.update({
          where: { id: rdv.id },
          data: { status: 'completed' },
        });
      }
    } else {
      // Create new RDV automatically
      const newRDV = await prisma.RDV.create({
        data: {
     
          
          date: visitDate,
          status: "completed",
          type: "Doctor-Created",
          description:"visite urgente",
          patient: {
            connect: { matricule: parseInt(patientId) },
          },
          doctor: {
            connect: { userId: BigInt(doctorId) },
          }
        },
        
      });

      rdvId = newRDV.id;
    }

    const newVisit = await prisma.visit.create({
      data: {
       // medicalRecordId: req.body.patientId,
        RDVId: rdvId,
        doctor: "khouloud",
        weight: parseFloat(visitEntry.weight),
        height: parseFloat(visitEntry.height),
        consultationPerformed: visitEntry.consultationPerformed === "true",
        specialist: visitEntry.specialist,
        ReasonsForConsultation: visitEntry.ReasonsForConsultation,
        response: visitEntry.response,
        respiratoryFunction: visitEntry.respiratoryFunction,
        circulatoryFunction: visitEntry.circulatoryFunction,
        motorFunction: visitEntry.motorFunction,
        auditionR: parseFloat(visitEntry.auditionR),
        auditionL: parseFloat(visitEntry.auditionL),
        visionRWithoutCorrection: parseFloat(visitEntry.visionRWithoutCorrection),
        visionLWithoutCorrection: parseFloat(visitEntry.visionLWithoutCorrection),
        visionRWithCorrection: parseFloat(visitEntry.visionRWithCorrection),
        visionLWithCorrection: parseFloat(visitEntry.visionLWithCorrection),
        fitnessAptitude: visitEntry.fitnessAptitude === "true",
        fitnessReasons: visitEntry.fitnessReasons,
        ordonnance:ordonnanceUrl||null,            
        //rapport: visitEntry.rapport|| null,               
        Dispense: visitEntry.Dispense|| null, 
      },
    });

    const visitId = newVisit.id;

    await handleSubTests(visitEntry, visitId,filesArray);

    return res.status(201).json({ message: "Visit created successfully", visitId });
  } catch (error) {
    console.error("Error creating visit:", error);
    return res.status(500).json({ error: "Error creating visit.",error });
  }
};
const updateVisit = async (req, res) => {
  const data = JSON.parse(req.body.data);
  const visitEntry = data.visit[0];
  const parsedVisitId =parseInt( req.params.id);
  const ordonnanceFile = req.files.find(file => file.fieldname === 'ordonnance');
  let ordonnanceUrl = '';
  if (ordonnanceFile) {
    const uniqueFileName = `${Date.now()}-${ordonnanceFile.originalname.split(' ')[0]}`;

    const result = await uploadFiles(ordonnanceFile.buffer,uniqueFileName,ordonnanceFile.mimetype);
    ordonnanceUrl =`https://hzncribglsfchiskzplu.supabase.co/storage/v1/object/public/files/${uniqueFileName}`;
  }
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

  
    let fileUrl = '';
    try {
      const uniqueFileName = `test/${Date.now()}-${file.originalname.split(' ')[0].split('.')[0]}`;

     await uploadFiles(file.buffer,"treaty",uniqueFileName,file.mimetype);


   fileUrl=`https://hzncribglsfchiskzplu.supabase.co/storage/v1/object/public/files/${uniqueFileName}`
    } catch (err) {
      console.error("❌ upload failed:", err.message);
    }

    filesArray.push({
      performed,
      
      file:fileUrl, // ✅ URL instead of file buffer
      ...metadata,   // Includes: date, place, result, etc.
    });
  }
}


console.log("Received files:", filesArray);

  try {
    const existingVisit = await prisma.visit.findUnique({
      where: { id: parsedVisitId },
    });

    if (!existingVisit) {
      return res.status(404).json({ error: "Visit not found" });
    }

    const updatedVisit = await prisma.visit.update({
      where: { id: parsedVisitId },
      data: {
        date: visitEntry.date ? new Date(visitEntry.date) : existingVisit.date,
        doctor: visitEntry.doctor || existingVisit.doctor,
        weight: parseFloat(visitEntry.weight),
        height: parseFloat(visitEntry.height),
        consultationPerformed: visitEntry.consultationPerformed === "true",
        specialist: visitEntry.specialist,
        ReasonsForConsultation: visitEntry.ReasonsForConsultation,
        response: visitEntry.response,
        respiratoryFunction: visitEntry.respiratoryFunction,
        circulatoryFunction: visitEntry.circulatoryFunction,
        motorFunction: visitEntry.motorFunction,
        auditionR: parseFloat(visitEntry.auditionR),
        auditionL: parseFloat(visitEntry.auditionL),
        visionRWithoutCorrection: parseFloat(visitEntry.visionRWithoutCorrection),
        visionLWithoutCorrection: parseFloat(visitEntry.visionLWithoutCorrection),
        visionRWithCorrection: parseFloat(visitEntry.visionRWithCorrection),
        visionLWithCorrection: parseFloat(visitEntry.visionLWithCorrection),
        fitnessAptitude: visitEntry.fitnessAptitude === "true",
        fitnessReasons: visitEntry.fitnessReasons,
        ordonnance:ordonnanceUrl||null,            
        //rapport: visitEntry.rapport|| null,               
        Dispense: visitEntry.Dispense|| null, 
      },
    });

    const visitId = updatedVisit.id;

    await handleSubTests(visitEntry, visitId,filesArray);

    return res.status(200).json({ message: "Visit updated successfully", visitId });
  } catch (error) {
    console.error("Error updating visit:", error);
    return res.status(500).json({ error: "Error updating visit." });
  }
};
const getVisit = async (req, res) => {
  const visitId = parseInt(req.params.id);

  try {
    const visit = await prisma.visit.findUnique({
      where: { id: visitId },
      include: {
        Rapports: true,
        ScreeningTestResult: {
          include: {
            screeningTest: true,
          },
        },
        clinicalExams: true,
        additionalTests: {
          include: {
            file: true,
          },
        },
      },
    });

 
    if (!visit) {
      return res.status(404).json({ error: "Visit not found." });
    }

    res.status(200).json(visit);

  } catch (error) {
    console.error("❌ Error fetching visit:", error.message);
    res.status(500).json({ error: "Internal server error.", details: error.message });
  }}
const handleSubTests = async (visitEntry, visitId,filesArray) => {
console.log(visitEntry.Rapports);
  if(visitEntry.Rapports){
    console.log("Rapports data:", visitEntry.Rapports);
    try {
      const existingRapport = await prisma.rapport.findUnique({
        where: { visitId },
      });

      if (existingRapport) {
        await prisma.rapport.update({
          where: { id: existingRapport.id },
          data: { type: visitEntry.Rapports.type,
            appareil: visitEntry.Rapports.appareil,
             maladie: visitEntry.Rapports.maladie,
             description: visitEntry.Rapports.description,
          },
        });
      } else {
        await prisma.rapport.create({
          data: {
             type: visitEntry.Rapports.type,
            appareil: visitEntry.Rapports.appareil,
             maladie: visitEntry.Rapports.maladie,
             description: visitEntry.Rapports.description,
            visitId:visitId
          },
        });
      }
    } catch (err) {
      console.error("❌ Error in rapport:", err.message);
    }
  }
  if (visitEntry.screeningTestResults) {
    for (const testResult of visitEntry.screeningTestResults) {
      if (!testResult.symptom) continue;

      try {
        const existing = await prisma.screeningTestResult.findUnique({
          where: {
            screeningTestId_visitId: {
              screeningTestId: testResult.screeningTestId,
              visitId,
            },
          },
        });

        const data = {
          symptom: Array.isArray(testResult.symptom)
            ? testResult.symptom
            : [testResult.symptom],
          specification: testResult.specification,
        };

        if (existing) {
          await prisma.screeningTestResult.update({
            where: { id: existing.id },
            data,
          });
        } else {
          await prisma.screeningTestResult.create({
            data: {
              ...data,
              screeningTestId: testResult.screeningTestId,
              visitId,
            },
          });
        }
      } catch (err) {
        console.error("❌ Error in screeningTestResult:", err.message);
      }
    }
  }

  if (visitEntry.clinicalExams) {
    for (const exam of visitEntry.clinicalExams) {
      if (!exam.result) continue;

      try {
        const existingExam = await prisma.clinicalExam.findUnique({
          where: {
            screeningTestId_visitId_type: {
              screeningTestId: exam.screeningTestId,
              visitId,
              type: exam.type,
            },
          },
        });

        const data = { result: exam.result };

        if (existingExam) {
          await prisma.clinicalExam.update({
            where: { id: existingExam.id },
            data,
          });
        } else {
          await prisma.clinicalExam.create({
            data: {
              ...data,
              screeningTestId: exam.screeningTestId,
              type: exam.type,
              visitId,
            },
          });
        }
      } catch (err) {
        console.error("❌ Error in clinicalExam:", err.message);
      }
    }
  }

  
  if (visitEntry.additionalTests && filesArray) {
    for (const test of visitEntry.additionalTests) {
      if (!test.performed) continue;
      const relatedFiles = filesArray.filter(
        (file) => file.performed === test.performed
      );
  
      if (relatedFiles.length === 0) continue;
      try {
        const existing = await prisma.additionalTest.findUnique({
          where: {
            performed_visitId_type: {
              performed: test.performed,
              visitId,
              type: test.type,
            },
          },
        });

        let additionalTest;
        

        if (existing) {
          additionalTest = await prisma.additionalTest.update({
            where: { id: existing.id },
            data: { performed: test.performed },
          });
        } else {
          additionalTest = await prisma.additionalTest.create({
            data: {
              type: test.type,
              performed: test.performed,
              visitId,
            },
          });
        }
       
        // Handle  files 
        const relatedFiles = filesArray.filter(
          (f) =>
            f.performed === additionalTest.performed
            
        );
  
        if (relatedFiles.length) {
          const existingFiles = await prisma.file.findMany({
            where: { testId: additionalTest.id },
            select: { id: true },
          });
  
          const existingFileIds = existingFiles.map((f) => f.id);
          const incomingFileIds = relatedFiles
            .filter((file) => file.id)
            .map((file) => file.id);
  
          const filesToDelete = existingFileIds.filter(
            (id) => !incomingFileIds.includes(id)
          );
  
          await prisma.file.deleteMany({
            where: {
              id: { in: filesToDelete },
            },
          });
  
          for (const fileItem of relatedFiles) {
           const existingFile = await prisma.file.findUnique({
              where: {
                testId_id: {
                  testId: additionalTest.id,
                  id: parseInt(fileItem.id),
                },
              },
            });
  
            const fileData = {
              type: fileItem.type,
              date: fileItem.date,
              place: fileItem.place,
              result: fileItem.result,
              file: fileItem.file,
            };
  
            if (existingFile) {
              await prisma.file.update({
                where: { id: parseInt(fileItem.id) },
                data: fileData,
              });
            } else {
              await prisma.file.create({
                data: {
                  ...fileData,
                  testId: additionalTest.id,
                },
              });
            }
          }}
      } catch (err) {
        console.error("❌ Error in additionalTest:", err.message);
      }
    }
  }
};


module.exports = {createVisit,updateVisit,handleSubTests,getVisit};