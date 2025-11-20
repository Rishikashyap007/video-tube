import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import dotenv from "dotenv"

dotenv.config()

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME ,
    api_key: process.env.CLOUD_API_KEY , 
    api_secret: process.env.CLOUD_API_SECRET ,  
})
// Upload to Cloudinary:
// 1. Accept the local file path (provided by the multer middleware after saving the file locally).
// 2. Validate the file path exists.
// 3. Upload the file to Cloudinary using the SDK.
// 4. Once uploaded, delete the local file using fs.unlinkSync to clean up temp storage.
// 5. Return the Cloudinary upload response (contains the URL, public_id, etc.).
// 6. If upload fails, delete the local file (if it exists) and return null.

const uploadOnCloudinary=async(localFilePath)=>{
    try {
        if(!localFilePath) return null

        const response = await cloudinary.uploader.upload(localFilePath,{
            resource_type:"auto"
        })
        console.log("file uploaded on clodinary",response.url);
        fs.unlinkSync(localFilePath)
        return response
        
    } catch (error) {
        fs.unlinkSync(localFilePath)
        return null
    }
}

export {uploadOnCloudinary}