const express = require("express");
const { verifyToken } = require("../middlewares/authMiddleware");
const router = express.Router();

const { getNotif,updateNotif } = require("../controllers/NotificationsControllers");

router.use(verifyToken);
router.get("/all", getNotif);
router.put("/:id", updateNotif); 
module.exports = router;