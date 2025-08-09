const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getExamStats = async () => {
  try {
    const currentYear = new Date().getFullYear();
    const startOfYear = new Date(currentYear, 0, 1);
    const endOfYear = new Date(currentYear, 11, 31, 23, 59, 59, 999);

    const [totalMalePatients, totalFemalePatients] = await Promise.all([
      prisma.patient.count({
        where: { user: { gender: { equals: 'male', mode: 'insensitive' } } }
      }),
      prisma.patient.count({
        where: { user: { gender: { equals: 'female', mode: 'insensitive' } } }
      })
    ]);

    const [firstYearMale, firstYearFemale] = await Promise.all([
      prisma.patient.count({
        where: {
          student: { yearOfStudy: 1 },
          user: { gender: { equals: 'male', mode: 'insensitive' } }
        }
      }),
      prisma.patient.count({
        where: {
          student: { yearOfStudy: 1 },
          user: { gender: { equals: 'female', mode: 'insensitive' } }
        }
      })
    ]);

    const [completedMale, completedFemale] = await Promise.all([
      prisma.patient.count({
        where: {
          student: { yearOfStudy: 1 },
          user: { gender: { equals: 'male', mode: 'insensitive' } },
          RDV: {
            some: {
              status: 'completed',
              updatedAt: { gte: startOfYear, lte: endOfYear }
            }
          }
        }
      }),
      prisma.patient.count({
        where: {
          student: { yearOfStudy: 1 },
          user: { gender: { equals: 'female', mode: 'insensitive' } },
          RDV: {
            some: {
              status: 'completed',
              updatedAt: { gte: startOfYear, lte: endOfYear }
            }
          }
        }
      })
    ]);

    const [allRdvMale, allRdvFemale] = await Promise.all([
      prisma.patient.count({
        where: {
          student: { yearOfStudy: 1 },
          user: { gender: { equals: 'male', mode: 'insensitive' } },
          RDV: {
            some: {
              updatedAt: { gte: startOfYear, lte: endOfYear }
            }
          }
        }
      }),
      prisma.patient.count({
        where: {
          student: { yearOfStudy: 1 },
          user: { gender: { equals: 'female', mode: 'insensitive' } },
          RDV: {
            some: {
              updatedAt: { gte: startOfYear, lte: endOfYear }
            }
          }
        }
      })
    ]);

   
    const results = {
      totalPatients: {
        male: totalMalePatients,
        female: totalFemalePatients,
        total: totalMalePatients + totalFemalePatients
      },
      firstYearStudents: {
        male: firstYearMale,
        female: firstYearFemale,
        total: firstYearMale + firstYearFemale
      },
      completedRdvFirstYear: {
        male: completedMale,
        female: completedFemale,
        total: completedMale + completedFemale
      },
      allRdvFirstYear: {
        male: allRdvMale,
        female: allRdvFemale,
        total: allRdvMale + allRdvFemale
      }
    };

    return results;
  } catch (error) {
    console.error("Error fetching exam stats:", error);
    throw error;
  }
};

module.exports = getExamStats;


