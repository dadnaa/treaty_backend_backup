// routes/doctorRoutes.js
const express = require("express");
const { verifyToken } = require("../middlewares/authMiddleware");
const {getAllRDVsForPatient} = require("../controllers/patientControllers/getAllRDV");

const {createVisit,updateVisit,getVisit} = require('../controllers/DoctorControllers/visitsControllers/visitController'); 
const  getAllPatients  = require('../controllers/DoctorControllers/getPatients');
const {getAllMedicalRecords,updateMedicalRecord} = require('../controllers/DoctorControllers/visitsControllers/medicalRecord'); // Import
const { createUnavailability, deleteUnavailability, createRDV, updateRDV } = require("../controllers/DoctorControllers/availability/RDV&availability");
const { upload } = require("../middlewares/multerMiddleware");
const { getRDVs } = require("../controllers/DoctorControllers/dashboardController");
const { unavailable } = require("../controllers/DoctorControllers/availability/unavailable");
const router = express.Router();
const verifyuser = (req, res, next) => {
    if (req.user.role !== "doctor") {
        return res.status(403).json({ message: "Accès refusé. doctor uniquement." });
    }
    next();
};




//router.use(verifyToken, verifyuser);

router.get("/unavailablities",unavailable);
router.get('/patients', getAllPatients);
router.post('/getMedicalRecord', getAllMedicalRecords);  
router.put('/CreateMedicalRecord',upload.any(), updateMedicalRecord);
router.post('/createVisit',upload.any(),createVisit);
router.put('/updateVisit/:id',upload.any(),updateVisit);
router.delete('/unavailable/:id', deleteUnavailability);
router.post('/unavailable', createUnavailability);
router.post('/createRDV',createRDV);
router.put('/updateRDV/:id',updateRDV);
router.get("/getRDV/:patientId",getAllRDVsForPatient); 
router.get("/getRDV",getAllRDVsForPatient); 
router.get('/getVisit/:id', getVisit);
router.get('/dashboard', getRDVs);
console.log(process.listeners('exit').length, "exit listeners .");

module.exports = router;
