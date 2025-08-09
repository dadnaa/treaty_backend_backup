const prisma = require("../../../config/prismaClient");

exports.filterUsers = async (req, res) => {
    const { matricule, roleName, professionalStatus, status } = req.query;

    try {
        const filterConditions = {};

        if (matricule) {
            filterConditions.matricule = BigInt(matricule);
        }

        if (roleName) {
            filterConditions.role = { is: { roleName } };
        }

        if (status) {
            if (status !== 'ACTIVE' && status !== 'INACTIVE') {
                return res.status(400).json({ message: "Status must be 'ACTIVE' or 'INACTIVE'" });
            }
            filterConditions.accountStatus = status;
        }

        if (roleName === 'patient' && professionalStatus) {
            if (professionalStatus === 'employee') {
                filterConditions.patient = { employee: { isNot: null } };
            } else if (professionalStatus === 'student') {
                filterConditions.patient = { student: { isNot: null } };
            } else {
                return res.status(400).json({ message: "Invalid professionalStatus. Use 'employee' or 'student'" });
            }
        }

        const users = await prisma.user.findMany({
            where: filterConditions,
            include: {
                doctor: true,
                patient: {
                    include: {
                        employee: true,
                        student: true,
                    },
                },
                role: true,
            },
        });

        if (users.length === 0) {
            return res.status(404).json({ message: "No users found matching the criteria" });
        }

        const usersWithDetails = users.map(user => ({
            matricule: user.matricule,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phoneNumber: user.phoneNumber,
            photo: user.photo,
            dateOfBirth: user.dateOfBirth, // Format YYYY-MM-DD
            placeOfBirth: user.placeOfBirth,
            address: user.address,
            gender: user.gender,
            roleName: user.role?.name,
            accountStatus: user.accountStatus,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            doctor: user.doctor
                ? {
                      specialization: user.doctor.specialization,
                      yearsOfExperience: user.doctor.yearsOfExperience,
                      workSchedules: user.doctor.workSchedules,
                  }
                : null,
            patient: user.patient
                ? {
                      medicalRecord: user.patient.medicalRecord,
                      employee: user.patient.employee,
                      student: user.patient.student,
                  }
                : null,
        }));

        res.status(200).json(usersWithDetails);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};
