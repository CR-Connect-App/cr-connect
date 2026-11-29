import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Admin from './models/Admin.js';

dotenv.config();

const createAdmins = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);
    console.log('Connected to MongoDB Atlas.');

    // 1. Check or update/create admin@gmail.com
    let adminEmail = await Admin.findOne({ email: 'admin@gmail.com' });
    if (adminEmail) {
      adminEmail.password = 'Admin@123';
      adminEmail.username = 'admin@gmail.com';
      adminEmail.name = 'Super Admin';
      await adminEmail.save();
      console.log('✅ Updated existing admin@gmail.com with password Admin@123');
    } else {
      adminEmail = await Admin.create({
        username: 'admin@gmail.com',
        email: 'admin@gmail.com',
        password: 'Admin@123',
        name: 'Super Admin',
        role: 'superadmin',
      });
      console.log('✅ Created new admin: admin@gmail.com / Admin@123');
    }

    // 2. Also ensure legacy admin username exists with Admin@123 as well as admin123
    let adminLegacy = await Admin.findOne({ username: 'admin' });
    if (adminLegacy) {
      adminLegacy.password = 'Admin@123';
      adminLegacy.email = 'admin@crconnect.edu';
      await adminLegacy.save();
      console.log('✅ Updated admin with password Admin@123');
    } else {
      await Admin.create({
        username: 'admin',
        email: 'admin@crconnect.edu',
        password: 'Admin@123',
        name: 'Super Admin',
        role: 'superadmin',
      });
      console.log('✅ Created admin / Admin@123');
    }

    console.log('\n🎉 All Admin accounts ready on MongoDB Atlas!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error creating admin:', err);
    process.exit(1);
  }
};

createAdmins();
