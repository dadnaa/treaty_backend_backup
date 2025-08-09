const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const dayjs = require('dayjs');
const utc = require('dayjs/plugin/utc');
const timezone = require('dayjs/plugin/timezone');

dayjs.extend(utc);
dayjs.extend(timezone);

const getAllRDVsForPatient = async (req, res, next) => {
    const patientId = req.params.patientId || req.user?.matricule;
  const tz = 'Africa/Algiers';
  
  try {
    let rdvs;
    if(patientId) {
     rdvs = await prisma.rDV.findMany({
        where: {
          patientId,
        },
        orderBy: {
          date: 'desc',
        },
        include: {
          visit: {
            include: {
              ScreeningTestResult: {
                include: {
                  screeningTest: true,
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
      });}else { rdvs = await prisma.rDV.findMany({
        orderBy: {
          date: 'desc',
        },
        include: {
          patient: {
            include: {
              user: {
            select: {
              firstName: true,
              lastName: true,
            },},
          }
          },
        }, });

      }
 
    const formattedRDVs = rdvs.map(rdv => {
      const formattedDate = dayjs(rdv.date).tz(tz);
      return {
        id: rdv.id,
        doctorId: rdv.doctorId,
        status: rdv.status,
patientId: rdv.patientId,
        date: formattedDate.format('YYYY-MM-DD'), 
        time: formattedDate.format('HH:mm'), 
        description: rdv.description,
        fullname: `${rdv.patient?.user.firstName || ''} ${rdv.patient?.user.lastName || ''}`,
    visitId: rdv.visit? rdv.visit.id : null,
      };
    });

    
    return res.json(formattedRDVs);

  } catch (error) {
    console.log("Error fetching RDVs:", error);
    return res.status(500).json({ error: "Internal Server Error", message: error.message });
  }
};

module.exports = { getAllRDVsForPatient };
