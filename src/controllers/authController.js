const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const prisma = require("../prismaClient"); 

const sendResetCodeEmail = require("../utils/sendResetCodeEmail");

require("dotenv").config(); 

const SECRET_KEY = process.env.JWT_SECRET; 


async function loginUser(req, res) {
  const { email, password, role } = req.body;

  try {
    // Vérifier si l'utilisateur existe et inclure son rôle et son mot de passe
    const user = await prisma.user.findUnique({
      where: { email },
      select: { 
        matricule: true, // BigInt
        email: true, 
        password: true,  
        role: { select: { name: true } } ,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        photo:true,
        dateOfBirth:true,
        placeOfBirth:true,
        address:true,
        gender:true,
        patient: { 
          select: { 
            student: { select: { yearOfStudy: true } }, 
            employee: { select: { jobTitle: true } }
          } 
        },
        doctor: { 
          select: { 
            specialization: true, 
            yearsOfExperience: true, 
            workSchedules: true
          } 
        }
      }
    });

    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    // Vérifier que le champ password est bien défini
    if (!user.password) {
      console.error("Erreur : le champ password est null ou undefined pour cet utilisateur.");
      return res.status(500).json({ message: "Erreur serveur : mot de passe introuvable" });
    }

    // Vérifier le mot de passe
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Mot de passe incorrect" });
    }

   
    // Générer le token JWT avec matricule en string
    const token = jwt.sign(
      { matricule: user.matricule, email: user.email, role: user.role.name },
      SECRET_KEY,
      { expiresIn: "1h" }
    );
    

    res.status(200).json({
        message: "Login successful",
        token,
        user: {
            matricule: user.matricule,
            role: user.role.name,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            phoneNumber: user.phoneNumber,
            photo:user.photo,
            dateOfBirth:user.dateOfBirth,
            placeOfBirth:user.placeOfBirth,
            address:user.address,
            gender:user.gender,
            yearOfStudy: user.patient?.student?.yearOfStudy || null, 
            jobTitle: user.patient?.employee?.jobTitle || null, 
            specialization: user.doctor?.specialization || null,
            yearsOfExperience: user.doctor?.yearsOfExperience || null, 
            workSchedules: user.doctor?.workSchedules || null 

  
        },
       
    });
   // res.json({ token, role: user.role.name });
  } catch (error) {
    console.error("Erreur lors de la connexion:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
}




async function forgotPassword(req, res) {
  try {
    const { email } = req.body;

    // Vérifier si l'utilisateur existe
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: "L'email n'existe pas" });
    }

    // Générer un code à 5 chiffres
    const resetCode = Math.floor(10000 + Math.random() * 90000).toString(); // Code à 5 chiffres

    // Définir la date d'expiration (15 min)
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    // Vérification de l'existence de la table
    if (!prisma.passwordReset) {
      return res.status(500).json({ error: "Table PasswordReset non trouvée dans Prisma" });
    }

    // Sauvegarder ou mettre à jour le code en base
    await prisma.passwordReset.upsert({
      where: { email },
      update: { token: resetCode, expiresAt },
      create: { email, token: resetCode, expiresAt }
    });

    // Envoyer le code par email
    await sendResetCodeEmail(email, resetCode);

    res.status(200).json({ message: "Code à 5 chiffres envoyé à votre email" });
  } catch (error) {
    console.error("Erreur:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
}

async function verifyResetCode(req, res) {
  try {
    const { resetCode } = req.body;

    // Vérifier si le code est valide
    const passwordReset = await prisma.passwordReset.findFirst({ where: { token: resetCode } });

    if (!passwordReset) {
      return res.status(400).json({ message: "Code invalide" });
    }

    // Vérifier si le code est expiré
    if (passwordReset.expiresAt < new Date()) {
      return res.status(400).json({ message: "Code expiré" });
    }

    // Code valide, on peut passer à l'étape suivante
    res.status(200).json({ message: "Code valide", email: passwordReset.email });
  } catch (error) {
    console.error("Erreur lors de la vérification du code:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
}






async function updatePassword(req, res) {
  try {
    const { email, newPassword, resetCode } = req.body;

    // Vérification des champs requis
    if (!email || !newPassword || !resetCode) {
      return res.status(400).json({ message: "Tous les champs sont requis. (email, newPassword, resetCode)" });
    }

    // Vérifier si le code est valide
    const passwordReset = await prisma.passwordReset.findFirst({ where: { token: String(resetCode), email } });

    if (!passwordReset) {
      return res.status(400).json({ message: "Code invalide ou expiré" });
    }

    // Vérifier si le code est expiré
    if (passwordReset.expiresAt < new Date()) {
      return res.status(400).json({ message: "Code expiré" });
    }

    // Hasher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Mettre à jour le mot de passe de l'utilisateur
    await prisma.user.update({
      where: { email },
      data: { password: hashedPassword }
    });

    // Supprimer le code de réinitialisation après utilisation
    await prisma.passwordReset.deleteMany({ where: { token: String(resetCode), email } });

    res.status(200).json({ message: "Mot de passe réinitialisé avec succès" });
  } catch (error) {
    console.error("Erreur lors de la mise à jour du mot de passe:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
}




module.exports = { loginUser, forgotPassword, updatePassword ,verifyResetCode};
