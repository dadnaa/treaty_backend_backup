const prisma = require("../../config/prismaClient");
const ExcelJS = require("exceljs");
const { logError } = require("../utils/errorLogger");
const generatePassword = require("../utils/passwordGenerator");
const { sendEmail, sendEmailToUser } = require("../../config/mailer");
const fs = require("fs");

const importUsers = async (fileBuffer) => {
  try {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(fileBuffer);
    const worksheet = workbook.worksheets[0];

    const users = [];
    const errors = [];
    const updatedWorkbook = new ExcelJS.Workbook();
    const updatedWorksheet = updatedWorkbook.addWorksheet("Users");

    updatedWorksheet.addRow([
      "Matricule", "First Name", "Last Name", "Email", "Phone", "Role", "Professional Status", "Generated Password", "Status"
    ]);

    for (let i = 2; i <= worksheet.rowCount; i++) {
      try {
        const row = worksheet.getRow(i);
        if (row.values.every((cell) => cell === null || cell === undefined || cell === "")) {
          continue;
        }

        const excelDate = row.getCell(6).value;
        const dateOfBirth = excelDate instanceof Date ? excelDate : new Date(Number(excelDate));

        const user = {
          matricule: row.getCell(1).value,
          firstName: String(row.getCell(2).value || "").trim(),
          lastName: String(row.getCell(3).value || "").trim(),
          email: String(row.getCell(4).value || "").trim(),
          phoneNumber: String(row.getCell(5).value || "").trim(),
          dateOfBirth: isNaN(dateOfBirth.getTime()) ? null : dateOfBirth,
          placeOfBirth: String(row.getCell(7).value || "").trim(),
          address: String(row.getCell(8).value || "").trim(),
          gender: String(row.getCell(9).value || "").trim(),
          role: String(row.getCell(10).value || "").trim().toLowerCase(),
          professionalStatus: String(row.getCell(11).value || "").trim(),
          specialization: String(row.getCell(12).value || "").trim(),
          yearsOfExperience: row.getCell(13).value,
          yearOfStudy: row.getCell(14).value,
          jobTitle: String(row.getCell(15).value || "").trim(),
        };

        users.push(user);
      } catch (rowError) {
        logError(`Error processing row ${i}: ${rowError.message}`);
        errors.push({ reason: `Row processing error`, row: i });
      }
    }

    const existingUsers = await prisma.user.findMany({
      where: {
        OR: [
          { matricule: { in: users.map(u => u.matricule) } },
          { email: { in: users.map(u => u.email) } }
        ]
      },
      select: { matricule: true, email: true },
    });
    

    const existingMatricules = new Set(existingUsers.map((u) => Number(u.matricule)));
    const existingEmails = new Set(existingUsers.map((u) => u.email));

    const validUsers = [];
   
    for (const user of users) {
      if (existingMatricules.has(user.matricule) || existingEmails.has(user.email)) {
        errors.push({ reason: "Duplicate matricule or email", user });
        continue;
      }
      try {
        const { plainPassword, hashedPassword } = await generatePassword();
        user.password = hashedPassword;
        user.generatedPassword = plainPassword;
        validUsers.push(user);
      } catch (passwordError) {
        logError(`Password generation error for ${user.email}: ${passwordError.message}`);
        errors.push({ reason: "Password generation failed", user });
      }
    }
    
    console.log(validUsers);

    if (validUsers.length > 0) {
      try {
        await prisma.user.createMany({
          data: validUsers.map(({ password, matricule, firstName, lastName, email, phoneNumber, dateOfBirth, placeOfBirth, address, gender, role }) => ({
            matricule, firstName, lastName, email, phoneNumber, dateOfBirth, placeOfBirth, address, gender, roleName: role, password
          })),
          skipDuplicates: true,
        });
      } catch (insertError) {
        logError(`Database insertion error: ${insertError.message}`);
      }

      for (const user of validUsers) {
        try {
          if (user.role === "doctor") {
            await prisma.doctor.create({
              data: { userId: user.matricule, specialization: user.specialization, yearsOfExperience: user.yearsOfExperience }
            });
          } else if (user.role.toLowerCase() === "patient") {
          console.log("user",user);
           try { await prisma.patient.create({
              data: {
                matricule: user.matricule,
                student: user.professionalStatus.toLowerCase() === "student" ? { create: { yearOfStudy: user.yearOfStudy } } : undefined,
                employee: user.professionalStatus.toLowerCase() === "employee" ? { create: { jobTitle: user.jobTitle } } : undefined,
                MedicalRecords: {
                  create: {}}
                  
                
              },
              include: {
                MedicalRecords: true,
              }
              
            });
           
          } catch (error) {console.log("hada wch rah dayer prblm",error)}
       
          }
     await sendEmailToUser(user);
        } catch (roleError) {
          logError(`Error handling role for ${user.email}: ${roleError.message}`);
          errors.push({ reason: "Role assignment error", user });
        }
      }
    }

    for (const { reason, user } of errors) {
      const row = updatedWorksheet.addRow([
        user?.matricule || "N/A",
        user?.firstName || "N/A",
        user?.lastName || "N/A",
        user?.email || "N/A",
        user?.phoneNumber || "N/A",
        user?.role || "N/A",
        user?.professionalStatus || "N/A",
        "Error",
        reason,
      ]);
    
      const errorCell = row.getCell(8);
    
      errorCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFFF0000" }, 
      };
    
      errorCell.font = { bold: true, color: { argb: "FFFFFFFF" } }; 
    }
    

    for (const user of validUsers) {
      updatedWorksheet.addRow([user.matricule, user.firstName, user.lastName, user.email, user.phoneNumber, user.role, user.professionalStatus, user.generatedPassword, "Success"]);
    }

    const updatedFilePath = "./src/excel_files/exports/UpdatedUsers.xlsx";
    const errorLogPath= "./src/excel_files/exports/errors.log";
    await updatedWorkbook.xlsx.writeFile(updatedFilePath);
   await sendEmail([updatedFilePath]);
  } catch (error) {
    logError(`Critical error in importUsers: ${error.message}`);
  }
};

module.exports = importUsers;