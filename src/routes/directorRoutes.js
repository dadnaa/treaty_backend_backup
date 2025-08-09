const express = require("express");
const { verifyToken } = require("../middlewares/authMiddleware");


const router = express.Router();
const verifyuser = (req, res, next) => {
  
    if (req.user.role !== "director") {
        return res.status(403).json({ message: "Accès refusé. director uniquement." });
    }
    next();
};
router.use(verifyToken, verifyuser);

console.log(process.listeners('exit').length, "exit listeners .");

module.exports = router;
