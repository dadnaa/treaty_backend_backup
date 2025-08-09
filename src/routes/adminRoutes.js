const express = require("express");
const { verifyToken } = require("../middlewares/authMiddleware");

//const { uploadExcel } = require("../controllers/adminControllers/uploadFile"); // Import from adminController
const {upload} = require("../middlewares/multerMiddleware");
const {filterUsers}  = require("../controllers/adminControllers/filterUsers");
const router = express.Router();
const {updateUserStatus}=require("../controllers/adminControllers/status");
const {dashboard}=require("../controllers/adminControllers/dashboard");
const {updateUser,createUser} = require("../controllers/adminControllers/updateUsers");
const {handleExcelUpload} = require("../controllers/adminControllers/cloudinaryControllers");
const verifyAdmin = (req, res, next) => {
  
    if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Accès refusé. Admin uniquement." });
    }
    next();
};
//router.use(verifyToken, verifyAdmin);

router.get("/users", filterUsers);
router.post("/upload", upload.single("file"), handleExcelUpload);
router.put("/status/:id",updateUserStatus);
router.get("/dashboard", dashboard);
router.post("/createUser",createUser);
router.put("/updateUser",updateUser);
console.log(process.listeners('exit').length, "exit listeners .");

module.exports = router;

