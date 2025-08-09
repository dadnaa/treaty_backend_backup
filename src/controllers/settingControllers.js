const {uploadFiles} = require("../middlewares/multerMiddleware");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const bcrypt = require("bcryptjs");
const crypto = require("crypto");


const updateUserProfile = async (req, res) => {
  try {
    const { address, phoneNumber, specialization, jobTitle ,workingHours} = JSON.parse(req.body.data);
    let photoUrl = null;
    console.log("req.body.data",req.user||"walouuu")
    const matricule = req.user?.matricule||"987666756"; // Extract matricule from token

    console.log(matricule);

    // Handle file upload if a photo is provided
   if (req.file) {
    console.log("File received:", req.file);
  await uploadFiles(req.file.buffer,"treaty", req.file.originalname, req.file.mimetype);

  const uniqueFileName = `${Date.now()}-${req.file.originalname}`;
  
  photoUrl = `https://hzncribglsfchiskzplu.supabase.co/storage/v1/object/public/files/${uniqueFileName}`;
}

    // Get user role and employee status from the database
    const user = await prisma.user.findUnique({
        where: { matricule },
        select: { 
         
          role: { select: { name: true } },
          patient: { 
            select: { 
              employee: { select: { jobTitle: true } }
            } 
          },
          doctor: { 
            select: { specialization: true,
              workSchedules: {select: { startTime: true, endTime: true } }
             }
          }
        }
      });
  

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Determine which fields to update based on the user's role
    let updateData = {
      address: address ,
      phoneNumber: phoneNumber ,
      photo: photoUrl ||null ,
    };

    if (user.role.name === "doctor") {
        updateData.doctor = { update: { specialization: specialization || undefined ,
          workSchedules: {update: workingHours ? { startTime: workingHours.from, endTime: workingHours.to } : undefined } } };
        
      } else if (user.role.name === "patient") {
        if (user.patient?.employee) {
          updateData.patient = { update: { employee: { update: { jobTitle: jobTitle || undefined } } } };
        }}

    // Update user information
    const updatedUser = await prisma.user.update({
      where: { matricule },
      data: updateData,
    });

    res.json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};
const updatePassword = async (req, res) => {
  try {
    const matricule = req.user?.matricule||"987666756"; // Récupération de l'ID utilisateur depuis les paramètres
    const { oldPassword, newPassword } = req.body;

    // Vérifier si l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { matricule: matricule },
    });

    if (!user) {
      return res.status(404).json({ error: "Utilisateur non trouvé" });
    }

    // Vérifier si l'ancien mot de passe est correct
    const passwordMatch = await bcrypt.compare(oldPassword, user.password);
    if (!passwordMatch) {
      return res.status(400).json({ error: "Ancien mot de passe incorrect" });
    }

    // Hacher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Mettre à jour le mot de passe
    await prisma.user.update({
      where: { matricule :matricule },
      data: { password: hashedPassword },
    });

    res.status(200).json({ message: "Mot de passe mis à jour avec succès" });
  } catch (error) {
    console.error("Erreur lors de la mise à jour du mot de passe:", error);
    res.status(500).json({ error: "Erreur serveur" });
  }
};
module.exports = { updateUserProfile,updatePassword };
