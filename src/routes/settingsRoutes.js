const express = require("express");
const { verifyToken } = require("../middlewares/authMiddleware");
const {updateUserProfile,updatePassword} = require("../controllers/settingControllers");
const {upload} = require("../middlewares/multerMiddleware");

const router = express.Router();




router.use(verifyToken);    
router.put("/updatePassword",updatePassword);
router.put("/update-user-profile", upload.single("photo"), updateUserProfile);
module.exports = router;
