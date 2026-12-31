import { v2 as cloudinary } from "cloudinary"
import { configDotenv } from "dotenv";
configDotenv()
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
})
export const uploadImage = async (filePath) => {
  const buffer = await filePath.arrayBuffer();
  const base64 = Buffer.from(buffer)
  return new Promise((resolve, reject) => {
    const uploadstream = cloudinary.uploader.upload_stream({ resource_type: "auto" }, (error, result) => {
      if (error) {
        reject(error);
      } else {
        resolve(result?.secure_url);
      }
    })
    uploadstream.end(base64)
  })
}
export const deleteImage = async (publicId) => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.destroy(publicId, (error, result) => {
      if (error) {
        reject(error);
      }
      else {
        resolve(result);
      }
    })
  })
}