const express = require("express");
const { forgotPassword, updatePassword,loginUser ,verifyResetCode} = require("../controllers/authController");

const router = express.Router();

router.post("/login", loginUser);
router.post("/forgot-password", forgotPassword);
// Route pour réinitialiser le mot de passe
router.post("/verifyResetCode", verifyResetCode);
router.post("/updatePassword", updatePassword);

module.exports = router;
