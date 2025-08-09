const multer = require("multer");
const dotenv = require("dotenv");
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');

dotenv.config();
const storage = multer.memoryStorage();
const upload = multer({ storage });


const s3 = new S3Client({
  region: 'eu-central-1', 
  endpoint: 'https://hzncribglsfchiskzplu.supabase.co/storage/v1/s3',
  credentials: process.env.CREDENTIALS, 
  forcePathStyle: true,
});


const uploadFiles = async (fileBuffer,bucketName,fileName,mimetype) => {
  const command = new PutObjectCommand({
    Bucket: "files",  
    Key: fileName, 
    Body: fileBuffer, 
    ContentType:mimetype, 
  });

  try {
    const data = await s3.send(command); 
    console.log('File uploaded successfully:', data);
    return `https://hzncribglsfchiskzplu.supabase.co/storage/v1/object/public/${bucketName}/${fileName}`;
  } catch (error) {
    console.error('Error uploading file:', error);
    throw error;
  }
};


module.exports = { upload, uploadFiles };
