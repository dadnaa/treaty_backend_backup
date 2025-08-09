require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");
const conversion=require("./middlewares/conversionMiddleware");
//const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const patientRoutes = require("./routes/patientRoute");
const adminRoutes = require("./routes/adminRoutes"); 
const doctorRoutes = require("./routes/doctorRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const statisticsRoutes = require("./routes/statisticsRoutes");
const directorRoutes = require("./routes/directorRoutes");
const notificationsRoute = require("./routes/notificationsRoute");
//const medicalRecordRoutes = require('./routes/medicalRecordRoutes'); 
const router = express.Router();
const prisma = new PrismaClient();
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(conversion);
// Routes
app.use((req, res, next) => {
  console.log("Middleware: Request body before updateUser:", req.body);
  next();
});

//app.use("/api/users", userRoutes);
app.use("/api/notifications",notificationsRoute);
app.use("/api/auth", authRoutes);
app.use("/api/patients", patientRoutes); 
//app.use("/api/settings",settingsRoutes); 
app.use("/api/director", directorRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/settings", settingsRoutes);
//app.use('/api/medical-records', medicalRecordRoutes);

app.use("/api/doctor", doctorRoutes);
app.use("/api/statistics", statisticsRoutes);
app.use((err, req, res, next) => {
  console.error("Erreur:", err);
  res.status(500).json({ message: "Erreur serveur" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server started on http://localhost:${PORT}`);
});
console.log(process.listeners('exit').length, "exit listeners added.");

module.exports = app;
