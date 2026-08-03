import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Admin from './models/Admin.js';

dotenv.config();

const test = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const admins = await Admin.find({});
    console.log(`Found ${admins.length} admins in DB:`);
    for (const a of admins) {
      console.log(`- Username: "${a.username}", Email: "${a.email}", Name: "${a.name}"`);
      const test1 = await a.matchPassword('Admin@123');
      const test2 = await a.matchPassword('admin123');
      console.log(`  Password matches 'Admin@123': ${test1}, 'admin123': ${test2}`);
    }

    // Also test auth controller logic:
    const query = 'admin@gmail.com'.toLowerCase().trim();
    const admin = await Admin.findOne({
      $or: [{ username: query }, { email: query }],
    });
    console.log('Query for admin@gmail.com found:', admin ? admin.username : 'NOT FOUND');
    if (admin) {
      console.log("Match 'Admin@123':", await admin.matchPassword('Admin@123'));
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

test();
