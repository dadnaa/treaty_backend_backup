const prisma = require("../../../config/prismaClient");

exports.updateUserStatus = async (req, res) => {
    const { matricule, accountStatus } = req.body;

    if (!matricule || !accountStatus) {
        return res.status(400).json({ message: "Matricule and status are required" });
    }

    if (accountStatus !== 'ACTIVE' && accountStatus !== 'INACTIVE') {
        return res.status(400).json({ message: "Status must be 'ACTIVE' or 'INACTIVE'" });
    }

    try {

        const updatedUser = await prisma.user.update({
            where: { matricule: BigInt(matricule) },
            data: { accountStatus: accountStatus },        
        });

        const updatedUserWithStringMatricule = {
            ...updatedUser,
            matricule: updatedUser.matricule,  
        };

        res.status(200).json({
            message: `User ${matricule} status updated to ${accountStatus}`,
            user: updatedUserWithStringMatricule,
        });
    } catch (error) {
        console.error(error);  
        res.status(500).json({ message: "Server Error", error });
    }
};
