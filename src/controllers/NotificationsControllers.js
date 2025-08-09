const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const getNotif=async(req,res,next)=>{
    const userId = req.user?.matricule||"112444678";
    console.log("User ID:", req.user);
       try{ 
        const notifications= await prisma.notification.findMany({
            where: {
                recipientId: userId,
            },
            orderBy: {
                createdAt: 'desc',
            },
        })
       console.log(notifications);
       res.status(200).json(notifications );
        }catch(err){res.status(500).json({ error: "Error fetching notifications", error: err });}
}
const updateNotif=async(req,res,next)=>{
    const { id } = req.params;
    try{ await prisma.notification.update({
        where: { id: parseInt(id) },
        data: {
            isRead: true,
        },
    });
}catch(err){res.status(500).json({ error: "Error updating notification", error: err });}}
module.exports = { getNotif ,updateNotif };