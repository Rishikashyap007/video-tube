import mongoose, { connect } from "mongoose";

const connectDB =async()=>{
    try {
        const Connection = await connect(`${process.env.DB_URL}/${process.env.DB_NAME}`,)
        console.log("Mongo DB Connected Successfully")
    } catch (error) {
        console.log("Mongo Connection error",error);
        process.exit(1)
    }
}

export default connectDB;