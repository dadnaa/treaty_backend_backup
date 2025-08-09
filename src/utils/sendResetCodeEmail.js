const nodemailer = require("nodemailer");
require("dotenv").config(); // Charger les variables d'environnement

// ⚙️ Configuration du transporteur SMTP Brevo
const transporter = nodemailer.createTransport({
  host: "smtp-relay.brevo.com",
  port: 587,
  auth: {
    user: process.env.SMTP_USER, // Identifiant Brevo
    pass: process.env.SMTP_PASS, // Mot de passe SMTP Brevo
  },
});

// 📩 Fonction pour envoyer l'email de réinitialisation
async function sendResetCodeEmail(email, resetCode) {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM, // Expéditeur (doit être validé sur Brevo)
      to: email,
      subject: "Réinitialisation de votre mot de passe",
      text: `Bonjour,\n\nVoici votre code de réinitialisation : ${resetCode}\n\nCe code est valide pendant 15 minutes.\n\nMerci.`,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Email envoyé à ${email}`);
  } catch (error) {
    console.error("❌ Erreur lors de l'envoi de l'email:", error);
  }
}

module.exports = sendResetCodeEmail;
