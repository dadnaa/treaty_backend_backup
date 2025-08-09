const fs = require("fs");
const path = require("path");
const importUsers = require("../../services/importUsers");

exports.uploadExcel = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
    }

    const fileUrl = req.file.path; 
    console.log("File uploaded to Cloudinary:", fileUrl);
    
    try {
        console.log("📂 File received, processing...");

        
        await importUsers(filePath);

        res.status(200).json({ message: "File processed successfully" });
    } catch (error) {
        console.error("❌ Error processing file:", error.message);
        res.status(500).json({ message: "Error processing the file", error: error.message });
    } finally {
       
        if (fs.existsSync(filePath)) {
            try {
                fs.unlinkSync(filePath);
                console.log("📂 File deleted after processing.");
            } catch (err) {
                console.error("❌ Error deleting file:", err.message);
            }
        }
    }
};
