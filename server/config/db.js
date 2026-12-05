import mongoose from 'mongoose';

const connectDB = async () => {
    try{
        const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI || process.env.MONGODB;
        if (!mongoUri) {
            throw new Error('MongoDB connection string is missing (set MONGO_URI or MONGODB in .env)');
        }
        const conn = await mongoose.connect(mongoUri);
        console.log(`MongoDB connected: ${conn.connection.host}`);
    }catch(error){
        console.error(`MongoDB Connection Error: ${error.message}`);
        process.exit(1);
    }
};
export default connectDB