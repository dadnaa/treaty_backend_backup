const dayjs = require('dayjs');
const utc = require('dayjs/plugin/utc');
const timezone = require('dayjs/plugin/timezone');
dayjs.extend(utc);
dayjs.extend(timezone);
// Set default timezone to Algeria (UTC+1)
dayjs.tz.setDefault('Africa/Algiers');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { findNextAvailableSlot } = require('./RDVautomatic');

const deleteUnavailability = async (req, res, next) => {
    const { id } = req.params;  
    
    try {
      
      const existingUnavailability = await prisma.unavailability.findUnique({
        where: { id: parseInt(id) },
      });
  
      if (!existingUnavailability) {
        return res.status(404).json({ error: "Unavailability not found" });
      }
  
    
      await prisma.unavailability.delete({
        where: { id: parseInt(id) },
      });
  
      res.status(200).json({ message: "Unavailability deleted successfully" });
    } catch (error) {
      console.error("Error deleting unavailability:", error);
      res.status(500).json({ error: "Error deleting unavailability" });
    }
  };
  const createRDV = async (req,res,next) => {
    console.log(req.user,"user");
    userId = req.user?.matricule||"112444678";
    const role = req.user?.role||"doctor"; 
  
    const {date,startTime,description} = req.body;
    let statusVal,doctorId,patientId,recipientId;
   
    
    if (role === 'doctor') {
      statusVal = 'scheduled';
      doctorId = userId;
      patientId = req.body.patientId ;
recipientId = patientId;
    } else if (role === 'patient') {
      statusVal = 'pending';
  patientId = userId;
  doctorId = req.body.doctorId ||"112444678";
  recipientId = doctorId;
    }
     
    const dateOnly = dayjs(date).format('YYYY-MM-DD');
  const Timing =dayjs.tz(`${dateOnly}T${startTime}`, 'Africa/Algiers');
  const dateTime=Timing;
    const doctor = await prisma.doctor.findUnique({
      where: { userId: doctorId },
    });
    if (!doctor) {
      return res.status(404).json({ error: "Doctor not found" });
    }
    const patient = await prisma.patient.findUnique({
        where: { matricule: patientId },
      });
      if (!patient) {
        return res.status(404).json({ error: "patient not found" });
      }
      try {
        const newRDV = await prisma.rDV.create({
          data: {
            doctorId:doctorId,
            patientId,
            date: dateTime,
            status:statusVal,
            description,
            
          },
        });
        try{  const sender= await prisma.user.findUnique({
          where: { matricule: userId },
          select: {
            firstName: true,
            lastName: true,
            roleName: true,
        }});
       await prisma.notification.create({
          data: {
            recipientId:recipientId ,
            content:[sender.firstName,sender.lastName,sender.roleName,dateOnly,startTime,description,statusVal]
       
          }});}catch (error) { 
            console.log(error);
            res.status(500).json({ error: "Error creating notification" });}
        res.status(201).json(newRDV);
      }catch (error) {
        res.status(500).json({ error: "Error creating RDV",error });}
        
  };

const updateRDV = async (req, res, next) => {
  const { id } = req.params;
  const {  status } = req.body;
  const userId = req.user?.matricule||"112444678";

  try {
    const existingRDV = await prisma.rDV.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingRDV) {
      return res.status(404).json({ error: "RDV not found" });
    }

   

    const updatedRDV = await prisma.rDV.update({
      where: { id: parseInt(id) },
      data: {
       
        status: status || existingRDV.status,
       
      },
    });
    try{  const sender= await prisma.user.findUnique({
      where: { matricule: userId },
      select: {
        firstName: true,
        lastName: true,
        roleName: true,
    }});
    const date=dayjs(updatedRDV.date).format('YYYY-MM-DD');
    const startTime=dayjs(updatedRDV.date).format('HH:mm');
   await prisma.notification.create({
      data: {
        recipientId:updatedRDV.patientId ,
        content:[sender.firstName,sender.lastName,sender.roleName,date,startTime,updatedRDV.description,status]
   
      }});}catch (error) { 
        console.log(error);
        res.status(500).json({ error: "Error creating notification" });}

    return res.status(200).json({
      message: "RDV updated successfully",
      data: updatedRDV,
    });

  } catch (error) {
    console.error("Error updating RDV:", error);
    return res.status(500).json({ error: "Error updating RDV" });
  }
};



const createUnavailability = async (req, res, next) => {
    const {dateStart,dateEnd, startTime, endTime, reason } = req.body;
  const doctorId = req.user?.matricule||"112444678";
    // Parse input as UTC
   const date = dayjs.tz(dateStart, 'Africa/Algiers').format('YYYY-MM-DD');

  // Start time in Africa/Algiers timezone
  const starTime = dayjs.tz(`${date}T${startTime}`, 'Africa/Algiers');
const startDateTime = starTime.add(1, 'hour'); 
  // End time is either provided, or defaults to 15 min after start
  const endDateTime = endTime
    ? dayjs.tz(`${date}T${endTime}`, 'Africa/Algiers')
    : startDateTime.add(15, 'minute');

    
    try {
     
      const doctor = await prisma.doctor.findUnique({ where: { userId: doctorId } });
      await new Promise((resolve) => setTimeout(resolve, 50));
      if (!doctor) return res.status(404).json({ error: "Doctor not found" });
  
     
      const newUnavailability = await prisma.unavailability.create({
        data: {
          doctorId,
          startTime: startDateTime.toISOString(),
          endTime: endDateTime.toISOString(),
          reason,
        },
      });
  
      // Find RDV in unavailability period 
      const rdvsToReschedule = await prisma.rDV.findMany({
        where: {
          doctorId,
          status: { notIn: ['cancelled', 'pending'] },
          date: { gte: startDateTime.toDate(), lt: endDateTime.toDate() },
        },
      });
      await new Promise((resolve) => setTimeout(resolve, 50));
      console.log("RDVs to reschedule:", rdvsToReschedule);
      // Reschedule each RDV
      let rescheduledCount = 0;
      for (const rdv of rdvsToReschedule) {
        let nextSlot = await findNextAvailableSlot(doctorId, endDateTime, dayjs(endDateTime).add(1, 'week'));
        
        // Skip if no slot found
        if (!nextSlot) {
          console.warn(`⚠️ No slot found for RDV ${rdv.id}`);
          continue;
        }
  
        // Update RDV
      const updatedRDV=  await prisma.rDV.update({
          where: { id: rdv.id },
          data: {
            date: nextSlot.toDate(),
            status: "Rescheduled",
          },
        });
        rescheduledCount++;
      
      try{  const sender= await prisma.user.findUnique({
        where: { matricule: doctorId },
        select: {
          firstName: true,
          lastName: true,
          roleName: true,
      }});
      const date=dayjs(updatedRDV.date).format('YYYY-MM-DD');
      const startTime=dayjs(updatedRDV.date).format('HH:mm');
     await prisma.notification.create({
        data: {
          recipientId:updatedRDV.patientId ,
          content:[sender.firstName,sender.lastName,sender.roleName,toString(date),startTime,updatedRDV.description,updatedRDV.status]
     
        }});}catch (error) { 
          console.log(error);
          res.status(500).json({ error: "Error creating notification" });}}
      return res.status(201).json({
        message: 'Unavailability created and RDVs rescheduled',
        unavailability: newUnavailability,
        rescheduledCount,
      });
    } catch (error) {
      console.error("Error:", error);
      return res.status(500).json({ error: "Server error" });
    }
  };


  module.exports = { createUnavailability, deleteUnavailability,createRDV,updateRDV };
  