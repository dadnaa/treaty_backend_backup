const prisma = require("../../../config/prismaClient");
const moment = require("moment");
const generatePassword = require("../../utils/passwordGenerator");
const { sendEmailToUser } = require("../../../config/mailer");
const {createRdvForNewPatient}= require("../DoctorControllers/availability/RDVautomatic");
const createUser = async (req,res,next) => {
    try {
      const { matricule, firstName, lastName, email, phoneNumber, dateOfBirth, placeOfBirth, address, gender, role, professionalStatus, specialization, yearsOfExperience, yearOfStudy, jobTitle, medicalRecords } = req.body;
  
      const existingUser = await prisma.user.findUnique({
        where: {
          matricule:BigInt(matricule), 
          
        }
      });
  
      if (existingUser) {
        throw new Error("User with the same matricule or email already exists");
      }
      const { plainPassword, hashedPassword } = await generatePassword();
      
      
      const createdUser = await prisma.user.create({
        data: {
          matricule,
          firstName,
          lastName,
          email,
          phoneNumber,
          dateOfBirth,
          placeOfBirth,
          address,
          gender,
          roleName: "patient",
          
          password: hashedPassword, 
        }
      });
  createdUser.generatedPassword = plainPassword;
      if (role === "doctor") {
        await prisma.doctor.create({
          data: {
            userId: createdUser.matricule,
            specialization,
            yearsOfExperience
          }
        });
      } else if (role === "patient") {
        await prisma.patient.create({
            data: {
              matricule: matricule,
              student: professionalStatus.toLowerCase() === "student" ? { create: { yearOfStudy:yearOfStudy } } : undefined,
              employee:professionalStatus.toLowerCase() === "employee" ? { create: { jobTitle:jobTitle } } : undefined,
              MedicalRecords: {
                create: {}}
                
              
            },
            include: {
              MedicalRecords: true,
            }
            
          });
          const rdv = await createRdvForNewPatient(matricule, "112444678");

          console.log('RDV for new patient created:', rdv);
      }
  
      await sendEmailToUser(createdUser);
  
    
     return res.status(201).json({
        message: "User created successfully",
        user: createdUser
      });   } catch (error) {
        console.log("Error creating user:", error.message);

      return res.status(500).json({ success: false, message: "Internal server error.",error: error.message });
      ; }
  };
  
  
  


const updateUser = async (req, res, next) => { 
    try {
        const { matricule, dateOfBirth, yearsOfExperience, currentYearOfStudy, ...newUserData } = req.body;

        if (!matricule) {
            return res.status(400).json({ success: false, message: "Matricule is required." });
        }

        let matriculeFormatted;
        try {
            matriculeFormatted = BigInt(matricule);  
        } catch (error) {
            return res.status(400).json({ success: false, message: "Invalid matricule format." });
        }

        let formattedDateOfBirth = null;
if (dateOfBirth) {
    const parsedDate = moment.utc(dateOfBirth, "DD-MM-YYYY", true);

    if (!parsedDate.isValid()) {
        return res.status(400).json({ success: false, message: "Invalid date format. Use DD-MM-YYYY." });
    }

    formattedDateOfBirth = parsedDate.add(1, "day").startOf("day").toDate();
}

        let formattedYearsOfExperience = null;
        if (yearsOfExperience !== undefined) {
            formattedYearsOfExperience = parseInt(yearsOfExperience, 10);
            if (isNaN(formattedYearsOfExperience)) {
                return res.status(400).json({ success: false, message: "Years of experience must be an integer." });
            }
        }

        // Validate Year of Study (Integer)
        let formattedYearOfStudy = null;
        if (currentYearOfStudy !== undefined) {
            formattedYearOfStudy = parseInt(currentYearOfStudy, 10);
            if (isNaN(formattedYearOfStudy)) {
                return res.status(400).json({ success: false, message: "Year of study must be an integer." });
            }
        }

        console.log("Searching for user with matricule:", matriculeFormatted);

        // Fetch existing user
        const existingUser = await prisma.user.findUnique({
            where: { matricule: matriculeFormatted },
            include: {
                patient: { select: { student: true, employee: true } },
                doctor: { select: { specialization: true } }
            }
        });

        if (!existingUser) {
            return res.status(404).json({ success: false, message: "User not found." });
        }

        console.log("User found:", existingUser);

        const { patient, doctor, ...oldUserData } = existingUser;
        const oldStudentData = patient?.student || null;
        const oldEmployeeData = patient?.employee || null;
        const oldDoctorData = doctor || null;

        const updatedUserFields = {};
        Object.keys(oldUserData).forEach((key) => {
            if (newUserData[key] !== undefined && newUserData[key] !== oldUserData[key]) {
                updatedUserFields[key] = newUserData[key];
            }
        });
        if (formattedDateOfBirth && oldUserData.dateOfBirth?.toISOString().split("T")[0] !== dateOfBirth) {
            updatedUserFields.dateOfBirth = formattedDateOfBirth;
        }

        if (formattedYearsOfExperience !== null && oldUserData.yearsOfExperience !== formattedYearsOfExperience) {
            updatedUserFields.yearsOfExperience = formattedYearsOfExperience;
        }

    
        const updatedStudentFields = formattedYearOfStudy !== null && oldStudentData?.yearOfStudy !== formattedYearOfStudy
            ? { student: { update: { yearOfStudy: formattedYearOfStudy } } }
            : {};

      
        const updatedUser = await prisma.user.update({
            where: { matricule: matriculeFormatted },
            data: {
                ...updatedUserFields,
                patient: Object.keys(updatedStudentFields).length ? { update: updatedStudentFields } : undefined
            }
        });

        return res.status(200).json({ success: true, message: "User updated successfully", data: updatedUser });

    } catch (error) {
        console.error("Error updating user:", error.message);
        return res.status(500).json({ success: false, message: "Internal server error." });
    }
};

module.exports = { createUser,updateUser };
