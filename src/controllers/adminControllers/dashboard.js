const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const  chronics = require('../StatisticsController/chronicControllers');
const infectious = require('../StatisticsController/infectiousController');
const getExamStats = require('../StatisticsController/ExamStatesController');
exports.dashboard = async (req, res) => {
  try {
    const totalUsers = await prisma.user.count();
    const totalDoctors = await prisma.doctor.count();
    const totalPatients = await prisma.patient.count();
    const employeePatients = await prisma.employeePatient.count();
    const studentPatients = await prisma.studentPatient.count();
    const activeUsers = await prisma.user.count({ where: { accountStatus: "ACTIVE" } });
    const inactiveUsers = await prisma.user.count({ where: { accountStatus: "INACTIVE" } });
    const pending = await prisma.rDV.count({ where: { status: "pending" } }); 
    const cancelled = await prisma.rDV.count({ where: { status: "cancelled" } });
    const scheduled = await prisma.rDV.count({ where: { status: "scheduled" } });
    const rescheduled = await prisma.rDV.count({ where: { status: "rescheduled" } });
    const approved = await prisma.rDV.count({ where: { status: "approved" } });
    const completed = await prisma.rDV.count({ where: { status: "completed" } });
   const {appareils:appareilc} = await chronics();
   const{disease: diseaseI}=await infectious();
   const allRdvYear = await prisma.visit.count();
const allrdvF = await prisma.rDV.count({
  where: {
    patient: {
      user: {
        gender: {
          equals: "female",
          mode: "insensitive"
        }
      }
    }
  }
});
const allrdvM = allRdvYear - allrdvF;
   const oriented= await prisma.visit.count({where: { consultationPerformed: true }});
   const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];

const weeklyStats = {};
weekdays.forEach(day => weeklyStats[day] = 0);

const today = new Date();
const todayIndex = Math.min(today.getDay(), 4);

const startDate = new Date(today);
startDate.setDate(today.getDate() - today.getDay()); // Go back to Sunday
startDate.setHours(0, 0, 0, 0);

const endDate = new Date(today);
endDate.setHours(23, 59, 59, 999);

const appointments = await prisma.RDV.findMany({
  where: {
    status:"completed",
    date: {
      gte: startDate,
      lte: endDate,
    }
  },
  select: { date: true }
});

appointments.forEach(appt => {
  const dayIdx = new Date(appt.date).getDay();
  if (dayIdx <= todayIndex && dayIdx <= 4) {
    const dayName = weekdays[dayIdx];
    weeklyStats[dayName]++;
  }
});

console.log(weeklyStats);


    res.status(200).json({
      message: "User Statistics",
      statistics: {
        totalUsers,
        totalDoctors,
        totalPatients,
        employeePatients,
        studentPatients,
        activeUsers,
        inactiveUsers,
        pending,
        cancelled,
        scheduled,
        rescheduled,
        approved,
        completed,
        oriented,
        weeklyRDV: weeklyStats,
        appareilc,
        diseaseI,
        allRdvYear,
    allrdvF,
allrdvM}
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error", error });
  }
};
