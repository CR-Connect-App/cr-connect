import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Admin from './models/Admin.js';
import User from './models/User.js';
import College from './models/College.js';
import Branch from './models/Branch.js';
import Division from './models/Division.js';
import Subject from './models/Subject.js';
import Note from './models/Note.js';
import Announcement from './models/Announcement.js';
import Assignment from './models/Assignment.js';
import Query from './models/Query.js';
import Discussion from './models/Discussion.js';
import Poll from './models/Poll.js';
import Event from './models/Event.js';
import LostFound from './models/LostFound.js';
import Complaint from './models/Complaint.js';
import Resource from './models/Resource.js';
import Notification from './models/Notification.js';

dotenv.config();

const cleanDatabase = async () => {
  try {
    console.log('Connecting to MongoDB Atlas...');
    await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);
    console.log('Connected to MongoDB Atlas.');

    // 1. Wipe all test users, notes, announcements, queries, polls, notifications, etc.
    console.log('🧹 Purging all test users and test content...');
    await Promise.all([
      User.deleteMany({}),
      Note.deleteMany({}),
      Announcement.deleteMany({}),
      Assignment.deleteMany({}),
      Query.deleteMany({}),
      Discussion.deleteMany({}),
      Poll.deleteMany({}),
      Event.deleteMany({}),
      LostFound.deleteMany({}),
      Complaint.deleteMany({}),
      Resource.deleteMany({}),
      Notification.deleteMany({}),
      Subject.deleteMany({}),
    ]);
    console.log('✅ Removed all dummy users, dummy notes, announcements, and queries.');

    // 2. Ensure Super Admin account is cleanly set up
    await Admin.deleteMany({});
    await Admin.create([
      {
        username: 'admin@gmail.com',
        email: 'admin@gmail.com',
        password: 'Admin@123',
        name: 'Super Admin',
        role: 'superadmin',
      },
      {
        username: 'admin',
        email: 'admin@crconnect.edu',
        password: 'Admin@123',
        name: 'Super Admin',
        role: 'superadmin',
      }
    ]);
    console.log('✅ Super Admin account verified: admin@gmail.com / Admin@123');

    // 3. Ensure a primary College exists so admin can immediately add branches and divisions
    let college = await College.findOne();
    if (!college) {
      college = await College.create({
        name: 'University Institute of Technology',
        code: 'CAMPUS01',
        city: 'Campus City',
        state: 'State',
      });
      console.log('✅ Created default College entity: University Institute of Technology');
    }

    // Reset crId and lrId on existing divisions if any exist
    await Division.updateMany({}, { crId: null, lrId: null });

    const totalUsers = await User.countDocuments();
    const totalAdmins = await Admin.countDocuments();
    const totalDivisions = await Division.countDocuments();
    const totalBranches = await Branch.countDocuments();

    console.log('\n📊 Database Status:');
    console.log(`- Super Admins: ${totalAdmins}`);
    console.log(`- Students/Users: ${totalUsers} (Clean slate - ready for new enrollments)`);
    console.log(`- Branches: ${totalBranches}`);
    console.log(`- Divisions: ${totalDivisions}`);
    console.log('\n🎉 Database is now completely clean and ready for real data!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error cleaning database:', err);
    process.exit(1);
  }
};

cleanDatabase();
