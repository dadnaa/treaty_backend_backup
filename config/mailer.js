const nodemailer = require("nodemailer");
const prisma = require("./prismaClient");
require("dotenv").config();

const sendEmail = async (filePaths) => {
    try {
        const admin = await prisma.user.findFirst({
            where: { roleName: "admin" },
            select: { email: true },
        });

        if (!admin) {
            console.error("❌ No admin found in the database.");
            return;
        }

        const transporter = nodemailer.createTransport({
          host: "smtp-relay.brevo.com",
          port: 587,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });

        await transporter.sendMail({
            from:process.env.EMAIL_FROM,
            to: admin.email,
            subject: "User Import Report",
            text: "Attached are the updated user list and error log.",
            attachments: filePaths.map((filePath) => ({
                filename: filePath.split("/").pop(),
                path: filePath,
            })),
        });

        console.log(`✅ Email sent successfully to ${admin.email}`);
    } catch (error) {
        console.error("❌ Email sending failed:", error.message);
    }
};

const sendEmailToUser = async (user) => {
    try {
        const transporter = nodemailer.createTransport({
            host: "smtp-relay.brevo.com",
            port: 587,
            auth: {
                user: process.env.SMTP_USER, // Your SMTP username
                pass: process.env.SMTP_PASS, // Your SMTP password
            },
        });

        const mailOptions = {
            from: process.env.EMAIL_FROM, // Sender's email
            to: user.email,              // Recipient's email
            subject: "Welcome to Treaty - Your Account Details",
            text: `Hello ${user.firstName} ${user.lastName},\n\nYour account has been created successfully! Here are your credentials:\n\nUsername: ${user.email}\nPassword: ${user.generatedPassword}\n\nPlease change your password after logging in for the first time.\n\nBest regards,\nTreaty Team`,
        };

        await transporter.sendMail(mailOptions);
        console.log(`✅ Welcome email sent to ${user.email}`);
    } catch (error) {
        console.error(`❌ Error sending email to ${user.email}: ${error.message}`);
    }
};

module.exports = {sendEmail, sendEmailToUser};
