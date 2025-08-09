const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const chronics = async () => {
  try {
    const currentYear = new Date().getFullYear();
    const startOfYear = new Date(currentYear, 0, 1);
    const endOfYear = new Date(currentYear, 11, 31, 23, 59, 59, 999);

    const chronicOptions = {
      'Respiratory Disease': ['Asthma', 'Allergy', 'Tuberculosis', 'Lung Inflammation (Pneumonitis / Pneumonia)', 'Other'],
      'heart Disease': ['High Blood Pressure (Hypertension)', 'Joint Rheumatism', 'Heart Rhythm Disorder (Arrhythmia)', 'Acute Rheumatic Fever (ARF)', 'Other'],
      'Digestive System Disease': ['Hepatitis', 'Crohn Disease', 'Celiac Disease', 'Stomach Ulcer (Gastric Ulcer)', 'Other'],
      'Gynecological System Disease': ['Ovarian Cyst', 'Menstrual Disorders', 'Other'],
      'Nervous System Disease': ['Epilepsy', 'Brain Tumors (Cavernoma)', 'Multiple Sclerosis (MS)', 'Bipolar Disorder', 'Obsessive-Compulsive Disorder (OCD)', 'Depression', 'Other'],
      
    };

    const reports = await prisma.rapport.findMany({
      where: {
        type: 'Chronic Disease',
        createdAt: {
          gte: startOfYear,
          lte: endOfYear,
        }
      },
      select: {
        appareil: true,
        maladie: true,
        Visit: {
          select: {
            consultationPerformed: true,
            RDV: {
              select: {
                patient: {
                  select: {
                    user: {
                      select: {
                        gender: true
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    let total = [];
    let appareils = [];
    let disease = [];
    let totalChronic = 0;
    let totalPatientOriented = 0;
    let totalPatientNotOriented = 0;

    for (const [appareil, maladies] of Object.entries(chronicOptions)) {
      let appareilTotal = 0;

      for (const maladie of maladies) {
        const filtered = reports.filter(r =>
          r.appareil === appareil && r.maladie === maladie
        );

        let totalCount = filtered.length;
        let femaleCount = 0;
        let maleCount = 0;
        let orientedYesCountF = 0;
        let orientedYesCountM = 0;

        for (const r of filtered) {
          const gender = r.Visit?.RDV?.patient?.user?.gender?.toLowerCase();
          const consulted = r.Visit?.consultationPerformed;

          if (gender === 'female') {
            femaleCount++;
            if (consulted) orientedYesCountF++;
          } else if (gender === 'male') {
            maleCount++;
            if (consulted) orientedYesCountM++;
          }
        }

        const orientedNoCountF = femaleCount - orientedYesCountF;
        const orientedNoCountM = maleCount - orientedYesCountM;

        appareilTotal += totalCount;
        totalPatientOriented += (orientedYesCountF + orientedYesCountM);
        totalPatientNotOriented += (totalCount - (orientedYesCountF + orientedYesCountM));

        disease.push({
          appareil,
          maladie,
          totalCount,
          femaleCount,
          maleCount,
          orientedYesCountF,
          orientedYesCountM,
          orientedNoCountF,
          orientedNoCountM
        });
      }

      appareils.push({
        appareil,
        appareilTotal
      });

      totalChronic += appareilTotal;
    }

    total.push({
      TOTAL_CHRONIC_DISEASES: totalChronic,
      TOTAL_PATIENTS_ORIENTED: totalPatientOriented,
      TOTAL_PATIENTS_NOT_ORIENTED: totalPatientNotOriented
    });

    return {
      total,
      appareils,
      disease
    };

  } catch (error) {
    console.error("Error fetching chronic diseases statistics:", error);
    return null;
  }
};

module.exports = chronics;
