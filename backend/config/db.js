// const mongoose = require("mongoose");
import mongoose from "mongoose";

const connectDataBase = async()=>{
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected sucessfully");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

const connectDB = connectDataBase; 
export default connectDB;