import mongoose from "mongoose";

const connectDB = async () => {
  try {
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });
    
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      dbName: 'blogy' 
    });
    
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

export default connectDB;