const express = require("express");
const { verifyToken } = require("../middlewares/authMiddleware");
const {upload} = require("../middlewares/multerMiddleware");
const {getAllRDVsForPatient} = require("../controllers/patientControllers/getAllRDV");
const { unavailable } = require("../controllers/DoctorControllers/availability/unavailable");
const { createRDV, updateRDV } = require("../controllers/DoctorControllers/availability/RDV&availability");
const router = express.Router();
const verifyuser = (req, res, next) => {
  
    if (req.user.role !== "patient") {
        return res.status(403).json({ message: "Accès refusé. patient uniquement." });
    }
    next();
};
router.use(verifyToken, verifyuser);
router.get("/getRDV",getAllRDVsForPatient); 
router.get("/unavailable",unavailable);
router.post("/createRDV",createRDV);
router.put("/updateRDV/:id",updateRDV);

console.log(process.listeners('exit').length, "exit listeners .");

module.exports = router;
