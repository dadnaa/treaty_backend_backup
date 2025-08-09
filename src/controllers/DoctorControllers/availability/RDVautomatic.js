const dayjs = require('dayjs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const utc = require('dayjs/plugin/utc');
const timezone = require('dayjs/plugin/timezone');
const isBetween = require('dayjs/plugin/isBetween');

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(isBetween);

const findNextAvailableSlot = async (doctorId, startDate, endDate) => {
  const workSchedule = await prisma.workSchedule.findUnique({
    where: { doctorId },
  });
  console.log("Start Date: ", startDate.toString());
  console.log("End Date: ", endDate.toString());
  
  if (!workSchedule) return null;

  const tz = workSchedule.timeZone || 'Africa/Algiers'; // Default timezone
  const [sessionHours, sessionMinutes] = workSchedule.session.split(':').map(Number);
  const sessionDuration = sessionHours * 60 + sessionMinutes;

  // 1. Fetch all unavailability and RDVs in the range
  const [allUnavailabilities, allRDVs] = await Promise.all([
    prisma.unavailability.findMany({
      where: {
        doctorId,
       // startTime: { gte: startDate.toDate() },
        //endTime: { lte: endDate.toDate() },
        //inbetween is doing great job tsema ne7it hadou
      }
    }),
    prisma.rDV.findMany({
      where: {
        doctorId,
        status: { notIn: ['cancelled', 'pending'] }
       /* date: {
          gte: startDate.toDate(),
          lte: endDate.toDate(),
        },*/ //inbetween is doing great job tsema ne7it hadi
        
      }
    })
  ]);
 
  console.log("RDVs: ", allRDVs);
  
  // 2. Process each day in the range
  for (
    let currentDate = startDate.tz(tz);  // Ensure we are using correct timezone
    currentDate.isBefore(endDate);
    currentDate = currentDate.add(1, 'day')
  ) {
    const dayName = currentDate.format('dddd').toLowerCase();
    if (!workSchedule.dayOfWeek.map(d => d.toLowerCase()).includes(dayName)) continue;

    const startHour = dayjs.tz(`${currentDate.format('YYYY-MM-DD')}T${workSchedule.startTime}`, tz).utc();  // Convert start time to UTC
    const endHour = dayjs.tz(`${currentDate.format('YYYY-MM-DD')}T${workSchedule.endTime}`, tz).utc();  // Convert end time to UTC

    // 3. Iterate over time slots for that day
    for (
      let slot = startHour;
      slot.isBefore(endHour);
      slot = slot.add(sessionDuration, 'minute')
    ) {
      const localSlotTime = slot.tz(tz);  // Convert to local time for the current slot

      // 4. Check if the slot is unavailable
      const isSlotUnavailable = allUnavailabilities.some(({ startTime, endTime }) => {
        const start = dayjs(startTime).tz(tz);
        const end = dayjs(endTime).tz(tz);
      
        return dayjs(localSlotTime).tz(tz).isBetween(start, end, null, '[)');
      });
      

      // 5. Check if the slot is already taken by a scheduled RDV
      const isSlotTaken = allRDVs.some(({ date }) => {
        const rdvTime = dayjs(date).tz(tz);  // Convert RDV time to local time
        return rdvTime.isBetween(localSlotTime, localSlotTime.add(15, 'minute'), null, '[)');  // Check if RDV overlaps
      });

      // 6. If the slot is available (not unavailable and not taken), return it
      if (!isSlotUnavailable && !isSlotTaken) {
        return localSlotTime;  // Found available slot, return it in local time
      }
    }
  }

  return null;  // No available slots found
};

  
const createRdvForNewPatient = async (patientId, doctorId) => {
    try {
      // Find the next available slot for the doctor
      const startDate = dayjs(); 
      const endDate = dayjs().add(1,'week'); 
      
      const nextAvailableSlot = await findNextAvailableSlot(doctorId, startDate, endDate);
  
      if (!nextAvailableSlot) {
        throw new Error('No available slot for RDV');
      }
  
      // Create RDV (appointment) for the patient with the found slot
      const rdv = await prisma.rDV.create({
        data: {
          patientId: patientId,
          doctorId: doctorId,
          date: nextAvailableSlot.toDate(),
          status: 'Scheduled',
          description:'obligatory', 
        },
      });
      try{  const sender= await prisma.user.findUnique({
        where: { matricule: doctorId },
        select: {
          firstName: true,
          lastName: true,
          roleName: true,
      }});
      const date=dayjs.utc(rdv.date).format('YYYY-MM-DD');
      const startTime=dayjs(rdv.date).format('HH:mm');
      console.log(date,startTime);
     await prisma.notification.create({
        data: {
          recipientId:patientId ,
          content:[sender.firstName,sender.lastName,sender.roleName,date,startTime,rdv.description,rdv.status]
     
        }});}catch (error) { 
          console.log(error);
      console.log('RDV created for the patient:', rdv);}
      return rdv;
        

    } catch (error) {
      console.error('Error creating RDV:', error);
      throw error;
    }
  };

  
module.exports = {
  
  findNextAvailableSlot,
  createRdvForNewPatient,

};
