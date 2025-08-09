const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getAllMedicalRecords = async(req, res) => {
  try {
    console.log("Fetching medical records for user ID:", req.body.userId);
        const record = await prisma.MedicalRecords.findFirst({
          where: {
            matricule: BigInt(req.body.userId),
          },
          include: {
           
            visits: {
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
                additionalTests: true,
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

module.exports = getAllMedicalRecords;
