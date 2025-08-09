const prisma = require("../../../config/prismaClient");
exports.getAllUsers = async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            include: {
                doctor: true,  
                patient: {
                    include: {
                        employee: true, 
                        student: true,  
                        medicalRecord: true,
                    }
                },
                role: true,     
            },
        });

       
        const usersWithDetails = users.map(user => ({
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
            doctor: user.doctor ? {
                specialization: user.doctor.specialization,
                yearsOfExperience: user.doctor.yearsOfExperience,
                workSchedules: user.doctor.workSchedules,
            } : null,
            patient: user.patient ? {
                medicalRecord: user.patient.medicalRecord ? {
                    bloodType: user.patient.medicalRecord.bloodType,
                    conditions: user.patient.medicalRecord.conditions,
                    notes: user.patient.medicalRecord.notes,
                } : null,
                employee: user.patient.employee ? {
                    jobTitle: user.patient.employee.jobTitle,
                } : null,
                student: user.patient.student ? {
                    studyYear: user.patient.student.yearOfStudy,
                } : null,
            } : null,
            
        }));

    
        const usersWithDetailsSerialized = handleBigInt(usersWithDetails);

        res.status(200).json(usersWithDetailsSerialized);
    } catch (error) {
        console.error(error);  
        res.status(500).json({ message: "Server Error", error });
    }
};
