import mongoose from "mongoose";

const connectDatabase = async () => {
  const uri =
    process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/encrypted_notes";

  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
};

export default connectDatabase;
