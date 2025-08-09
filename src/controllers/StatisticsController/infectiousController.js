const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const infectious = async () => {
  try {
    const currentYear = new Date().getFullYear();
    const startOfYear = new Date(currentYear, 0, 1);
    const endOfYear = new Date(currentYear, 11, 31, 23, 59, 59, 999);

    const infectiousDiseases = [
      "AIDS",
      "Seasonal Influenza",
      "Viral Hepatits",
      "Pulmonary Tuberculsis",
      "COVID-19",
      "Other"
    ];

    // Fetch all infectious disease reports for the year
    const reports = await prisma.rapport.findMany({
      where: {
        type: "Infectious Disease",
        createdAt: {
          gte: startOfYear,
          lte: endOfYear
        }
      },
      select: {
        maladie: true,
        Visit: {
          select: {
            consultationPerformed: true,
            RDV: {
              select: {
                patient: {
                  select: {
                    user: {
                      select: { gender: true }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    let disease = [];
    let totalInfectious = 0;
    let totalOriented = 0;
    let totalNotOriented = 0;

    for (const maladie of infectiousDiseases) {
      const filtered = reports.filter(r => r.maladie === maladie);
      const totalCount = filtered.length;

      let femaleCount = 0;
      let maleCount = 0;
      let orientedYesF = 0;
      let orientedYesM = 0;

      for (const r of filtered) {
        const gender = r.Visit?.RDV?.patient?.user?.gender?.toLowerCase();
        const consulted = r.Visit?.consultationPerformed;

        if (gender === "female") {
          femaleCount++;
          if (consulted) orientedYesF++;
        } else if (gender === "male") {
          maleCount++;
          if (consulted) orientedYesM++;
        }
      }

      const orientedNoF = femaleCount - orientedYesF;
      const orientedNoM = maleCount - orientedYesM;

      totalInfectious += totalCount;
      totalOriented += (orientedYesF + orientedYesM);
      totalNotOriented += (totalCount - orientedYesF - orientedYesM);

      disease.push({
        maladie,
        totalCount,
        femaleCount,
        maleCount,
        orientedYesF,
        orientedYesM,
        orientedNoF,
        orientedNoM
      });
    }

    const total = [{
      TOTAL_INFECTIOUS_DISEASES: totalInfectious,
      TOTAL_PATIENTS_ORIENTED: totalOriented,
      TOTAL_PATIENTS_NOT_ORIENTED: totalNotOriented
    }];

    return { disease, total };

  } catch (error) {
    console.error("Error fetching infectious diseases statistics:", error);
    return null;
  }
};

module.exports = infectious;
