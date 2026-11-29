import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';

dotenv.config();

async function check() {
  await mongoose.connect(process.env.MONGODB_URI);
  const users = await User.find({}, 'rollNo name').lean();
  users.forEach(u => console.log(`RollNo: "${u.rollNo}" (Length: ${u.rollNo.length})`));
  process.exit(0);
}
check();
