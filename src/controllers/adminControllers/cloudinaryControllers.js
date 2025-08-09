const { uploadToCloudinary } = require("../../middlewares/multerMiddleware");
const  importUsers  = require("../../services/importUsers");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const uploadProfilePicture = async (req, res) => {
  try {
    const { userId } = req.body;
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const result = await uploadToCloudinary(req.file.buffer);
    const imageUrl = result.secure_url;

    const updatedUser = await prisma.user.update({
      where: { matricule:BigInt(matricule) },
      data: { photo: imageUrl },
    });

    res.json({ message: "Profile picture updated", photo: updatedUser.photo });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

const getProfilePicture = async (req, res) => {
  try {
    const { matricule } = req.params;
    const user = await prisma.user.findUnique({
      where: { matricule:BigInt(matricule) },
      select: { photo: true },
    });

    if (!user) return res.status(404).json({ error: "User not found" });

    res.json({ phot: user.photo });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

const handleExcelUpload = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const processedData = await importUsers(req.file.buffer);

    res.json({ message: "Excel processed", data: processedData });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error processing file" });
  }
};

module.exports = { uploadProfilePicture, getProfilePicture, handleExcelUpload };
