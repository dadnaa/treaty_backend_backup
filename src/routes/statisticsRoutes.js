const express = require("express");
const { verifyToken } = require("../middlewares/authMiddleware");
const chronics=require("../controllers/StatisticsController/chronicControllers");
const infectious = require("../controllers/StatisticsController/infectiousController");
const router = express.Router();
const {writeToExcel} = require("../controllers/StatisticsController/excelFile");
const { dashboard } = require("../controllers/adminControllers/dashboard");



//router.use(verifyToken);    
router.get("/chronics", writeToExcel);

 router.get("/stat", dashboard);
module.exports = router;
