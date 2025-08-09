const express = require('express');
const router = express.Router();
const {
    getMedicalRecordsInactive,
    getMedicalRecordsActive,
    CreateMedicalRecord,
    getMedicalRecordByUserId,
    updateFullMedicalRecord
} = require('../controllers/medicalRecordController');
const { verifyDoctor } = require('../controllers/DoctorControllers/medicalRecordController');

router.get('/inactive', verifyDoctor, getMedicalRecordsInactive);
router.get('/active', verifyDoctor, getMedicalRecordsActive);
router.post('/CreateMedicalRecord',verifyDoctor,CreateMedicalRecord);
router.get("/:userId", getMedicalRecordByUserId);
router.put("/:userId", updateFullMedicalRecord);



module.exports = router;
