const dayjs = require("dayjs");
const utc = require("dayjs/plugin/utc");
const timezone = require("dayjs/plugin/timezone");
const prisma = require("../../../config/prismaClient");

dayjs.extend(utc);
dayjs.extend(timezone);

const tz = "Africa/Algiers";

const getRDVs = async (req, res) => {
  try {
    const rdvs = await prisma.rDV.findMany({
      orderBy: { date: 'asc' },
      include: {
        patient: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                photo: true,
              },
            },
            employee: true,
            student: true,
          },
        },
      },
    });

    const today = dayjs().tz(tz).startOf('day');

    const pending = [];
    const todayList = [];

    for (const rdv of rdvs) {
      const formattedDate = dayjs(rdv.date).tz(tz);
      const isToday = formattedDate.isSame(today, 'day');

      const status = rdv.patient?.employee
        ? rdv.patient.employee.jobTitle
        : rdv.patient?.student
        ? `${rdv.patient.student.yearOfStudy} year student`
        : null;

      const simple = {
        id: rdv.id,
        date: formattedDate.format('YYYY-MM-DD'),
        time: formattedDate.format('HH:mm'),
        cause: rdv.description,
        photo: rdv.patient?.user.photo || null,
        fullname: `${rdv.patient?.user.firstName || ''} ${rdv.patient?.user.lastName || ''}`,
        status,
        createdAt:rdv.updatedAt.toISOString(),
      };

      if (rdv.status === 'pending') {
        pending.push(simple);
      } else if (
        ['scheduled', 'approved', 'rescheduled','completed'].includes(rdv.status?.toLowerCase()) &&
        isToday
      ) {
        todayList.push(simple);
      }
    }

    return res.json({ pending, today: todayList });

  } catch (error) {
    console.error("Error fetching RDVs:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = { getRDVs };
