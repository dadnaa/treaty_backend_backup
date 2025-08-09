const prisma = require("../../../config/prismaClient");

const getAllPatients = async (req, res) => {
    try {
        const patients = await prisma.user.findMany({
            where: {
                patient: {
                    isNot: null,
                }
            },
            include: {
                patient: {
                    include: {
                        employee: true,
                        student: true,
                        MedicalRecords: true,
                    }
                },
                role: true,
            },
        });

        const filteredPatients = patients.filter(user => {
            const isActive = user.accountStatus === 'ACTIVE'; // Assuming you use 'ACTIVE'
            const hasMedicalRecord = user.patient?.MedicalRecords?.bloodType !== null;

            return isActive || hasMedicalRecord;
        });

        const patientsWithDetails = filteredPatients.map(user => ({
            matricule: user.matricule,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phoneNumber: user.phoneNumber,
            photo: user.photo,
            dateOfBirth: user.dateOfBirth.toLocaleDateString('en-CA'),
            placeOfBirth: user.placeOfBirth,
            address: user.address,
            gender: user.gender,
            roleName: user.roleName,
            accountStatus: user.accountStatus,
            createdAt: user.createdAt.toISOString(),
            updatedAt: user.updatedAt.toISOString(),
            patient: user.patient ? {
                medicalRecord: user.patient.MedicalRecords
                    ? (user.patient.MedicalRecords.bloodType === null ? false : true)
                    : false,
                employee: user.patient.employee ? {
                    jobTitle: user.patient.employee.jobTitle,
                } : null,
                student: user.patient.student ? {
                    studyYear: user.patient.student.yearOfStudy,
                } : null,
            } : null,
        }));

        res.status(200).json(patientsWithDetails);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error", error });
    }
};
module.exports = getAllPatients;