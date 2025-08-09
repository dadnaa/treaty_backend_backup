const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const dayjs = require("dayjs");
const utc = require("dayjs/plugin/utc");
const timezone = require("dayjs/plugin/timezone");
const unavailable=async (req,res,next)=>{
   const  doctorId  = req.user?.matricule||"112444678";
    try {
      const schedule = await prisma.workSchedule.findFirst({
        where: { doctorId: BigInt(doctorId) },
      });
      const unavailability = await prisma.unavailability.findMany({ 
            
            where: { doctorId: BigInt(doctorId) },
        });
        const RDV = await prisma.rDV.findMany({
            where: { doctorId: BigInt(doctorId) },
           })
            res.status(200).json({ schedule, unavailability, RDV });
    }catch (error) {res.status(500).json({ error: "Error fetching unavailability", error });}}
    module.exports = {unavailable};
