/*const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getMedicalRecordsInactive = async (req, res) => {
    try {
        const medicalRecords = await prisma.MedicalRecord.findMany({
            where: {
                bloodType: null
            }
        });
        res.json(medicalRecords);
    } catch (error) {
        res.status(500).json({ error: 'Erreur lors de la récupération des dossiers médicaux' });
    }
};


const getMedicalRecordsActive = async (req, res) => {
    try {
        const medicalRecords = await prisma.MedicalRecord.findMany({
            where: {
                NOT: {
                    bloodType: null
                }
            }
        });
        res.json(medicalRecords);
    } catch (error) {
        res.status(500).json({ error: 'Erreur lors de la récupération des dossiers médicaux' });
    }
};


const CreateMedicalRecord = async (req, res) => {
   
    const {
        patientId:matricule,socialSecurityNumber:ssn,
         bloodType, category:status, familySituation,
        tobaccoConsumption:tobacco, numberOfCigarettesPerDay:cigarettesPerDay, ageOfFirstUseSmoking:smokingFirstUseAge,
        ageOfFirstUseChewing:chewingFirstUseAge, ageOfFirstUseSnuff:snuffFirstUseAge, numberOfBoxesPerDayChewing:boxesPerDay,
        numberOfBoxesPerDaySnuff:snuffBoxesPerDay, exposurePeriod, consumesAlcohol:alcohol,alcohol:alcoholDetails, hasMedications:medications,
        medications:medicationsDetails, hasOtherSubstances:substances, otherSubstances:substancesDetails,
        hasCongenitalConditions:congenital, congenitalConditions:congenitalDetails, hasGeneralDiseases:diseases,
        generalDiseases:diseasesDetails, hasSurgeries:surgery, surgeries:surgeryDetails, hasDrugAllergies:allergies, drugAllergies:allergiesDetails,
         weight, height, auditionR, auditionL,
        visionRWithoutCorrection, visionLWithoutCorrection, visionRWithCorrection,
        visionLWithCorrection, fitnessAptitude, fitnessReasons, consultationPerformed,
        specialist, ReasonsForConsultation, response, respiratoryFunction,
        circulatoryFunction, motorFunction, screeningTests = [], additionalTests = [], clinicalExams = []
    } = req.body;

    try {
        console.log(" Vérification du dossier médical pour le patient :", patientId);

        const existingRecord = await prisma.medicalRecord.findUnique({
            where: { userId: patientId }
        });

        if (!existingRecord) {
            console.log(" Dossier médical non trouvé.");
            return res.status(404).json({ error: "Dossier médical non trouvé." });
        }

        console.log(" Dossier médical trouvé, mise à jour en cours...");
        const updatedRecord = await prisma.medicalRecord.update({
            where: { userId: patientId },
            data: {
                bloodType,
                category,
                familySituation,
                tobaccoConsumption,
                numberOfCigarettesPerDay,
                ageOfFirstUseSmoking,
                ageOfFirstUseChewing,
                ageOfFirstUseSnuff,
                numberOfBoxesPerDayChewing,
                numberOfBoxesPerDaySnuff,
                exposurePeriod,
                consumesAlcohol,
                hasMedications,
                medications,
                hasOtherSubstances,
                otherSubstances,
                hasCongenitalConditions,
                congenitalConditions,
                hasGeneralDiseases,
                generalDiseases,
                hasSurgeries,
                surgeries,
                hasDrugAllergies,
                drugAllergies,
            }
        });

        console.log(" Dossier médical mis à jour :", updatedRecord);

        console.log(" Création d'une nouvelle visite...");
        const newVisit = await prisma.visit.create({
            data: {
                medicalRecordId: patientId,
                date: new Date(visitDate),
                doctor,
                weight,
                height,
                auditionR,
                auditionL,
                visionRWithoutCorrection,
                visionLWithoutCorrection,
                visionRWithCorrection,
                visionLWithCorrection,
                fitnessAptitude,
                fitnessReasons,
                consultationPerformed,
                specialist,
                ReasonsForConsultation,
                response,
                respiratoryFunction,
                circulatoryFunction,
                motorFunction,
            }
        });

        console.log("Visite créée :", newVisit);

        // Ajouter les tests de dépistage
        console.log(" Ajout des tests de dépistage...");
        const createdScreeningTests = await Promise.all(
            screeningTests.map(async (test) => {
                console.log("Ajout du test de dépistage :", test);
                return prisma.screeningTest.create({
                    data: {
                        visitId: newVisit.id,
                        type: test.type,
                        results: {
                            create: test.results.map(result => ({
                                symptom: result.symptom,
                                specification: result.specification
                            }))
                        }
                    }
                });
            })
        );
        console.log(" Tests de dépistage ajoutés :", createdScreeningTests);

        // Ajouter les tests supplémentaires
        console.log(" Ajout des tests supplémentaires...");
        const createdAdditionalTests = await Promise.all(
            additionalTests.map(async (test) => {
                console.log(" Ajout du test supplémentaire :", test);
                return prisma.additionalTest.create({
                    data: {
                        visitId: newVisit.id,
                        type: test.type,
                        performed: test.performed,
                        type1: test.type1,
                        result: test.result
                    }
                });
            })
        );
        console.log(" Tests supplémentaires ajoutés :", createdAdditionalTests);

        // Ajouter les examens cliniques
        console.log(" Ajout des examens cliniques...");
        const createdClinicalExams = await Promise.all(
            clinicalExams.map(async (exam) => {
                console.log(" Ajout de l'examen clinique :", exam);
                return prisma.clinicalExam.create({
                    data: {
                        visitId: newVisit.id,
                        type: exam.type,
                        result: exam.result
                    }
                });
            })
        );
        console.log(" Examens cliniques ajoutés :", createdClinicalExams);

        res.status(200).json({
            message: "Dossier médical mis à jour avec succès et visite créée.",
            updatedRecord,
            newVisit,
            createdScreeningTests,
            createdAdditionalTests,
            createdClinicalExams
        });

    } catch (error) {
        console.error(" Erreur lors de la mise à jour et de la création :", error);
        res.status(500).json({ error: "Erreur lors de la mise à jour du dossier médical et la création de la visite." });
    }
};
//  Fonction pour récupérer un dossier médical par userId
const getMedicalRecordByUserId = async (req, res, next) => {
    try {
      const { userId } = req.params;
  
      // Vérifier si l'ID est valide
      if (isNaN(userId)) {
        return res.status(400).json({ message: "ID utilisateur invalide." });
      }
  
      // Rechercher le dossier médical
      const medicalRecord = await prisma.medicalRecord.findUnique({
        where: { userId: parseInt(userId) },
      });
  
      // Vérifier s'il existe
      if (!medicalRecord) {
        return res.status(404).json({ message: "Dossier médical non trouvé." });
      }
  
      // Convertir les BigInt en String
      res.status(200).json(JSON.parse(JSON.stringify(medicalRecord, (_, value) =>
        typeof value === "bigint" ? value.toString() : value
      )));
    } catch (error) {
      console.error(" Erreur :", error);
      next(error);
    }
  };
  
  //  Fonction pour mettre à jour un dossier médical COMPLET
  const updateFullMedicalRecord = async (req, res, next) => {
    try {
      const { userId } = req.params;
      const updatedData = req.body;
  
      // Vérifier si l'ID est valide
      if (isNaN(userId)) {
        return res.status(400).json({ message: "ID utilisateur invalide." });
      }
  
      // Vérifier si le dossier médical existe
      const existingRecord = await prisma.medicalRecord.findUnique({
        where: { userId: parseInt(userId) },
      });
  
      if (!existingRecord) {
        return res.status(404).json({ message: "Dossier médical non trouvé." });
      }
  
      // Mettre à jour toutes les informations du dossier médical
      const updatedRecord = await prisma.medicalRecord.update({
        where: { userId: parseInt(userId) },
        data: {
          bloodType: updatedData.bloodType,
          socialSecurityNumber: updatedData.socialSecurityNumber,
          category: updatedData.category,
          hasCongenitalConditions: updatedData.hasCongenitalConditions,
          congenitalConditions: updatedData.congenitalConditions,
          hasGeneralDiseases: updatedData.hasGeneralDiseases,
          generalDiseases: updatedData.generalDiseases,
          hasSurgeries: updatedData.hasSurgeries,
          surgeries: updatedData.surgeries,
          hasDrugAllergies: updatedData.hasDrugAllergies,
          drugAllergies: updatedData.drugAllergies,
          notes: updatedData.notes,
          familySituation: updatedData.familySituation,
          consumesAlcohol: updatedData.consumesAlcohol,
          hasMedications: updatedData.hasMedications,
          medications: updatedData.medications,
        },
      });
  
      // Convertir les BigInt en String
      res.status(200).json(JSON.parse(JSON.stringify(updatedRecord, (_, value) =>
        typeof value === "bigint" ? value.toString() : value
      )));
    } catch (error) {
      console.error(" Erreur :", error);
      next(error);
    }
  };



module.exports = {
    getMedicalRecordsInactive ,
    getMedicalRecordsActive,
  
    CreateMedicalRecord,
    getMedicalRecordByUserId,
    updateFullMedicalRecord
};*/