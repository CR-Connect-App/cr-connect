import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Admin from './models/Admin.js';
import College from './models/College.js';
import Branch from './models/Branch.js';
import Division from './models/Division.js';
import User from './models/User.js';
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

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting CR Connect Database Seeder...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cr_connect');
    console.log('Connected to MongoDB.');

    // Clear existing data
    await Promise.all([
      Admin.deleteMany(),
      College.deleteMany(),
      Branch.deleteMany(),
      Division.deleteMany(),
      User.deleteMany(),
      Subject.deleteMany(),
      Note.deleteMany(),
      Announcement.deleteMany(),
      Assignment.deleteMany(),
      Query.deleteMany(),
      Discussion.deleteMany(),
      Poll.deleteMany(),
      Event.deleteMany(),
      LostFound.deleteMany(),
      Complaint.deleteMany(),
      Resource.deleteMany(),
      Notification.deleteMany(),
    ]);
    console.log('🧹 Cleaned existing database collections.');

    // 1. Create Super Admin
    const admin = await Admin.create({
      username: 'admin@gmail.com',
      password: 'Admin@123',
      name: 'Super Admin',
      email: 'admin@gmail.com',
      role: 'superadmin',
    });
    console.log('✅ Super Admin created: admin@gmail.com / Admin@123');

    // 2. Create College
    const college = await College.create({
      name: "St. Xavier's Institute of Engineering & Technology",
      code: 'SXIET',
      city: 'Mumbai',
      state: 'Maharashtra',
      logo: 'https://images.unsplash.com/photo-1562774053-701939374585?w=200&auto=format&fit=crop&q=60',
    });
    console.log('✅ College created:', college.name);

    // 3. Create Branches
    const compBranch = await Branch.create({
      collegeId: college._id,
      name: 'Computer Engineering',
      code: 'COMP',
      description: 'Department of Computer Engineering and Computer Science',
      durationYears: 4,
    });

    const itBranch = await Branch.create({
      collegeId: college._id,
      name: 'Information Technology',
      code: 'IT',
      description: 'Department of Information Technology',
      durationYears: 4,
    });

    const mechBranch = await Branch.create({
      collegeId: college._id,
      name: 'Mechanical Engineering',
      code: 'MECH',
      description: 'Department of Mechanical and Automation Engineering',
      durationYears: 4,
    });
    console.log('✅ Branches created: Computer Engg, IT, Mechanical');

    // 4. Create Division
    const divisionA = await Division.create({
      collegeId: college._id,
      branchId: compBranch._id,
      name: 'A',
      semester: 4,
      academicYear: '2025-2026',
      roomNo: 'CR-402 (Building A)',
    });

    const divisionB = await Division.create({
      collegeId: college._id,
      branchId: compBranch._id,
      name: 'B',
      semester: 4,
      academicYear: '2025-2026',
      roomNo: 'CR-404 (Building A)',
    });
    console.log('✅ Divisions created: Div A and Div B');

    // 5. Create Users (CR, LR, and Students)
    const crUser = await User.create({
      name: 'Rohan Sharma',
      rollNo: '22COMP101',
      dob: '15/06/2004',
      password: 'password123', // Pre-hashed by hook
      gender: 'male',
      collegeId: college._id,
      branchId: compBranch._id,
      divisionId: divisionA._id,
      semester: 4,
      role: 'cr',
      isFirstLogin: false,
      email: 'rohan.cr@sxiet.edu',
      phone: '+91 98765 43210',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    });

    const lrUser = await User.create({
      name: 'Ananya Deshmukh',
      rollNo: '22COMP102',
      dob: '20/09/2004',
      password: 'password123',
      gender: 'female',
      collegeId: college._id,
      branchId: compBranch._id,
      divisionId: divisionA._id,
      semester: 4,
      role: 'lr',
      isFirstLogin: false,
      email: 'ananya.lr@sxiet.edu',
      phone: '+91 98765 43211',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    });

    // Link CR & LR to Division A
    divisionA.crId = crUser._id;
    divisionA.lrId = lrUser._id;
    await divisionA.save();

    // Regular Students
    const student1 = await User.create({
      name: 'Priya Patel',
      rollNo: '22COMP103',
      dob: '10/01/2005',
      password: '22COMP103', // Default password = Roll Number
      gender: 'female',
      collegeId: college._id,
      branchId: compBranch._id,
      divisionId: divisionA._id,
      semester: 4,
      role: 'student',
      isFirstLogin: true, // Needs forced password change on first login
      email: 'priya.patel@sxiet.edu',
      phone: '+91 98765 43212',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    });

    const student2 = await User.create({
      name: 'Aman Verma',
      rollNo: '22COMP104',
      dob: '05/11/2004',
      password: 'password123',
      gender: 'male',
      collegeId: college._id,
      branchId: compBranch._id,
      divisionId: divisionA._id,
      semester: 4,
      role: 'student',
      isFirstLogin: false,
      email: 'aman.verma@sxiet.edu',
      phone: '+91 98765 43213',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    });

    const student3 = await User.create({
      name: 'Rahul Patil',
      rollNo: 'SY25CPE050',
      dob: '14/08/2005',
      password: 'SY25CPE050', // Default password = Roll Number
      gender: 'male',
      collegeId: college._id,
      branchId: compBranch._id,
      divisionId: divisionA._id,
      semester: 4,
      role: 'student',
      isFirstLogin: true, // Needs forced password change on first login
      email: 'rahul.patil@sxiet.edu',
      phone: '+91 98765 43214',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    });

    const student4 = await User.create({
      name: 'Sneha Kulkarni',
      rollNo: '22COMP105',
      dob: '14/03/2005',
      password: 'password123',
      gender: 'female',
      collegeId: college._id,
      branchId: compBranch._id,
      divisionId: divisionA._id,
      semester: 4,
      role: 'student',
      isFirstLogin: false,
      email: 'sneha.k@sxiet.edu',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    });

    console.log('✅ Users created: CR (Rohan), LR (Ananya), Students (Priya, Aman, Sneha)');

    // 6. Create Subjects
    const dsa = await Subject.create({
      name: 'Data Structures & Algorithms',
      code: 'CS401',
      branchId: compBranch._id,
      semester: 4,
      totalUnits: 5,
      facultyName: 'Prof. K. Sharma',
    });

    const dbms = await Subject.create({
      name: 'Database Management Systems',
      code: 'CS402',
      branchId: compBranch._id,
      semester: 4,
      totalUnits: 5,
      facultyName: 'Dr. V. Mehta',
    });

    const os = await Subject.create({
      name: 'Operating Systems & System Programming',
      code: 'CS403',
      branchId: compBranch._id,
      semester: 4,
      totalUnits: 5,
      facultyName: 'Prof. S. Rane',
    });

    const cn = await Subject.create({
      name: 'Computer Networks',
      code: 'CS404',
      branchId: compBranch._id,
      semester: 4,
      totalUnits: 5,
      facultyName: 'Prof. M. Patil',
    });

    console.log('✅ Subjects created: DSA, DBMS, OS, CN');

    // 7. Create Hierarchical Notes (Semester -> Subject -> Unit -> Notes)
    await Note.create([
      {
        title: 'B-Trees & Red-Black Trees Complete Guide',
        description: 'Detailed unit notes with insertion, deletion diagrams and balanced tree proofs.',
        semester: 4,
        subjectId: dsa._id,
        unit: 3,
        fileType: 'pdf',
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileSize: '4.2 MB',
        divisionId: divisionA._id,
        uploadedBy: crUser._id,
        status: 'approved',
        tags: ['Trees', 'DSA', 'Unit 3', 'Important'],
        downloadsCount: 42,
      },
      {
        title: 'Graph Algorithms & Shortest Path (Dijkstra, Bellman-Ford)',
        description: 'Handwritten scanned notes by CR + solved university numericals.',
        semester: 4,
        subjectId: dsa._id,
        unit: 4,
        fileType: 'pdf',
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileSize: '6.8 MB',
        divisionId: divisionA._id,
        uploadedBy: crUser._id,
        status: 'approved',
        tags: ['Graphs', 'Algorithms', 'Unit 4'],
        downloadsCount: 68,
      },
      {
        title: 'Relational Algebra & Normalization (1NF to BCNF)',
        description: 'Comprehensive cheat sheet for schema decomposition and functional dependencies.',
        semester: 4,
        subjectId: dbms._id,
        unit: 2,
        fileType: 'pdf',
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileSize: '3.1 MB',
        divisionId: divisionA._id,
        uploadedBy: lrUser._id,
        status: 'approved',
        tags: ['Normalization', 'DBMS', 'Unit 2'],
        downloadsCount: 55,
      },
      {
        title: 'Concurrency Control & ACID Transactions',
        description: 'Two-phase locking protocol, Deadlock prevention, and Timestamp ordering.',
        semester: 4,
        subjectId: dbms._id,
        unit: 4,
        fileType: 'pdf',
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileSize: '2.9 MB',
        divisionId: divisionA._id,
        uploadedBy: student2._id,
        status: 'approved',
        tags: ['Transactions', 'ACID', 'Unit 4'],
        downloadsCount: 31,
      },
      {
        title: 'Process Synchronization & Semaphore Implementation',
        description: 'Dining philosophers, Producer-Consumer, and Readers-Writers problem solutions in C.',
        semester: 4,
        subjectId: os._id,
        unit: 2,
        fileType: 'pdf',
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        fileSize: '5.4 MB',
        divisionId: divisionA._id,
        uploadedBy: crUser._id,
        status: 'approved',
        tags: ['OS', 'Semaphores', 'Unit 2'],
        downloadsCount: 77,
      },
    ]);
    console.log('✅ Notes hierarchy seeded across Units.');

    // 8. Create Announcements
    await Announcement.create([
      {
        title: '🚨 Mid-Term Examination Schedule Released (Semester 4)',
        content:
          'Mid-term exams commence from March 18th, 2026. Seating arrangements and hall tickets are available at the department office. Attendance threshold of 75% is strictly enforced.',
        category: 'exam',
        isPinned: true,
        isEmergency: true,
        isGirlsOnly: false,
        divisionId: divisionA._id,
        createdBy: crUser._id,
      },
      {
        title: '📢 Smart India Hackathon 2026 - Division Team Registration',
        content:
          'Interested teams for SIH 2026 internal round must submit team composition (6 members with at least 1 female student) to CR/LR before Friday 5:00 PM.',
        category: 'hackathon',
        isPinned: true,
        isGirlsOnly: false,
        divisionId: divisionA._id,
        createdBy: crUser._id,
      },
      {
        title: '🌸 Women in Tech Mentorship Circle & Self-Defense Workshop',
        content:
          'Dear girls of Div A, we are organizing a special 2-hour interactive workshop on breaking into top tech companies and campus safety on Saturday at Auditorium 2. Refreshments provided!',
        category: 'workshop',
        isPinned: false,
        isGirlsOnly: true, // LR feature
        divisionId: divisionA._id,
        createdBy: lrUser._id,
      },
      {
        title: '📝 DBMS Lab Journal Final Submission Deadline',
        content:
          'All experiments (1 through 10) must be printed and signed by Prof. Mehta before March 12th. Late submissions will result in a 20% mark deduction in term work.',
        category: 'submission',
        isPinned: false,
        isGirlsOnly: false,
        divisionId: divisionA._id,
        createdBy: crUser._id,
      },
    ]);
    console.log('✅ Announcements seeded (including Pinned, Emergency, and Girls-Only).');

    // 9. Create Assignments
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);

    await Assignment.create([
      {
        title: 'Assignment 3: B+ Tree Indexing & Query Optimization',
        description: 'Design and write SQL queries for a 100,000-record dataset with execution plan analysis.',
        subjectId: dbms._id,
        divisionId: divisionA._id,
        dueDate: nextWeek,
        createdBy: crUser._id,
        attachments: [
          {
            fileName: 'DBMS_Assignment_3_Spec.pdf',
            fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            fileSize: '1.2 MB',
          },
        ],
      },
      {
        title: 'Assignment 2: Multi-threading & POSIX IPC in C',
        description: 'Implement a multi-threaded web cache simulator using mutexes and condition variables.',
        subjectId: os._id,
        divisionId: divisionA._id,
        dueDate: new Date(Date.now() + 4 * 24 * 3600 * 1000),
        createdBy: crUser._id,
      },
    ]);
    console.log('✅ Assignments seeded.');

    // 10. Create Polls
    await Poll.create([
      {
        question: 'When should we schedule the DSA Extra Doubt Solving Session with Prof. Sharma?',
        options: [
          { text: 'Saturday 10:00 AM - 12:00 PM', votes: 18 },
          { text: 'Saturday 2:00 PM - 4:00 PM', votes: 24 },
          { text: 'Sunday Online via Google Meet', votes: 12 },
        ],
        divisionId: divisionA._id,
        createdBy: crUser._id,
        isGirlsOnly: false,
      },
      {
        question: '🌸 (Girls-Only) Which skill area would you like covered in our LR Tech Workshop?',
        options: [
          { text: 'Cloud Architecture & AWS Certification Prep', votes: 14 },
          { text: 'Full-Stack React & AI Agent Integrations', votes: 19 },
          { text: 'Resume Review & Mock Technical Interviews', votes: 22 },
        ],
        divisionId: divisionA._id,
        createdBy: lrUser._id,
        isGirlsOnly: true, // LR feature
      },
    ]);
    console.log('✅ Live Polls seeded.');

    // 11. Create Events
    await Event.create([
      {
        title: 'Google Cloud & AI DevFest Mumbai 2026',
        description: 'Annual flagship technology conference featuring hands-on generative AI workshops.',
        category: 'workshop',
        venue: 'Main Auditorium & CS Labs',
        eventDate: new Date(Date.now() + 10 * 24 * 3600 * 1000),
        registrationLink: 'https://devfest.example.com',
        divisionId: divisionA._id,
        createdBy: crUser._id,
        attendees: [crUser._id, lrUser._id, student1._id],
      },
      {
        title: 'Inter-College RoboWars & CodeSprint 2026',
        description: '24-hour hackathon with cash prizes over ₹2,00,000.',
        category: 'competition',
        venue: 'Tech Park Hall B',
        eventDate: new Date(Date.now() + 15 * 24 * 3600 * 1000),
        registrationLink: 'https://codesprint.example.com',
        divisionId: divisionA._id,
        createdBy: crUser._id,
        attendees: [crUser._id, student2._id],
      },
    ]);
    console.log('✅ Events seeded.');

    // 12. Create Lost & Found
    await LostFound.create([
      {
        title: 'Casio Scientific Calculator fx-991CW',
        description: 'Black body with white slip cover, left on Bench 4 in Room 402 during OS lecture.',
        type: 'found',
        category: 'calculator',
        location: 'Room 402, 4th Floor',
        contactInfo: 'Contact CR Rohan Sharma (Roll 101) or collect from CR desk',
        divisionId: divisionA._id,
        reportedBy: student2._id,
        status: 'open',
      },
      {
        title: 'College ID Card & Metro Pass Lanyard',
        description: 'Blue SXIET lanyard with name card belonging to Semester 4 student.',
        type: 'found',
        category: 'id_card',
        location: 'College Library Ground Floor',
        contactInfo: 'Submitted to Library Front Desk',
        divisionId: divisionA._id,
        reportedBy: lrUser._id,
        status: 'open',
      },
    ]);
    console.log('✅ Lost & Found items seeded.');

    // 13. Create Complaints
    await Complaint.create([
      {
        title: 'Projector HDMI port malfunctioning in Room 402',
        description: 'Screen constantly flickers during DBMS slides. Faculty had to cancel demonstration.',
        category: 'infrastructure',
        isAnonymous: true,
        targetRep: 'cr',
        divisionId: divisionA._id,
        submittedBy: student2._id,
        status: 'under_review',
      },
      {
        title: 'Confidential: Inadequate lighting near Girls Common Room entrance',
        description: 'The corridor bulbs have been fused for two weeks causing safety concerns in evening batches.',
        category: 'infrastructure',
        isAnonymous: false,
        targetRep: 'lr', // LR confidential suggestion
        divisionId: divisionA._id,
        submittedBy: student1._id,
        status: 'open',
      },
    ]);
    console.log('✅ Complaints & Confidential Suggestions seeded.');

    // 14. Create Resources
    await Resource.create([
      {
        title: 'Database System Concepts (Silberschatz, Korth - 7th Ed PDF)',
        description: 'Standard prescribed university reference textbook with solutions.',
        category: 'book',
        subjectId: dbms._id,
        semester: 4,
        branchId: compBranch._id,
        divisionId: divisionA._id,
        linkUrl: 'https://db-book.com',
        uploadedBy: crUser._id,
      },
      {
        title: 'University Previous Year Question Papers (2022 - 2025 Solved)',
        description: 'Complete 4-year question bank with model answer keys for End-Sem revision.',
        category: 'pyq',
        subjectId: dsa._id,
        semester: 4,
        branchId: compBranch._id,
        divisionId: divisionA._id,
        year: '2025',
        fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        uploadedBy: crUser._id,
      },
      {
        title: 'Striver SDE Sheet & Blind 75 DSA Roadmap',
        description: 'Curated list of must-do coding interview questions with video solutions.',
        category: 'coding_sheet',
        subjectId: dsa._id,
        semester: 4,
        branchId: compBranch._id,
        linkUrl: 'https://takeuforward.org/interviews/strivers-sde-sheet-top-coding-interview-problems/',
        uploadedBy: lrUser._id,
      },
    ]);
    console.log('✅ Resource Library seeded.');

    // 15. Create Queries (Private 1-on-1 Student to CR/LR)
    await Query.create([
      {
        subject: 'Medical leave certificate submission for Mid-Term',
        studentId: student2._id,
        targetRole: 'cr',
        assignedRepId: crUser._id,
        divisionId: divisionA._id,
        status: 'in_progress',
        messages: [
          {
            senderId: student2._id,
            senderRole: 'student',
            message: 'Hi Rohan, I was hospitalized for 3 days. Can I submit medical certificate to HOD directly or through you?',
          },
          {
            senderId: crUser._id,
            senderRole: 'cr',
            message: 'Hey Aman! Get the doctor certificate attested, I will submit the batch batch file to HOD on Monday morning.',
          },
        ],
      },
      {
        subject: 'Private: Question regarding Women in Tech internship drive eligibility',
        studentId: student1._id,
        targetRole: 'lr',
        assignedRepId: lrUser._id,
        divisionId: divisionA._id,
        status: 'open',
        messages: [
          {
            senderId: student1._id,
            senderRole: 'student',
            message: 'Hi Ananya, is the upcoming Google STEP internship drive open for 4th sem or only 6th sem?',
          },
          {
            senderId: lrUser._id,
            senderRole: 'lr',
            message: 'Hi Priya! Yes, 4th sem girls are eligible. I have the preparation kit, sending it over!',
          },
        ],
      },
    ]);
    console.log('✅ Private Queries seeded (CR & LR support channels).');

    // 16. Create Public Discussions
    await Discussion.create({
      title: 'How to handle collisions in Open Addressing vs Chaining in DBMS B-Trees?',
      content:
        'In question 4 of the tutorial sheet, what is the best asymptotic time complexity comparison when load factor exceeds 0.75?',
      divisionId: divisionA._id,
      authorId: student2._id,
      isPinned: true,
      tags: ['DBMS', 'Hashing', 'Tutorial'],
      answers: [
        {
          authorId: crUser._id,
          content:
            'When load factor alpha > 0.75, separate chaining degrades gracefully with O(1 + alpha), while linear probing suffers severe clustering. Re-hashing is required!',
          isAccepted: true,
          likes: [student1._id, lrUser._id],
        },
      ],
    });
    console.log('✅ Division Public Discussions seeded.');

    console.log('\n======================================================');
    console.log('🎉 SEEDING COMPLETED SUCCESSFULLY!');
    console.log('------------------------------------------------------');
    console.log('🔑 DEMO CREDENTIALS:');
    console.log('1. Super Admin: admin / admin123 (Login via Admin Login)');
    console.log('2. CR (Class Rep): 22COMP101 / password123 (or DOB: 15/06/2004)');
    console.log('3. LR (Ladies Rep): 22COMP102 / password123 (or DOB: 20/09/2004)');
    console.log('4. Student (Priya): 22COMP103 / 10/01/2005 (Triggers 1st-time Password Change)');
    console.log('5. Student (Aman): 22COMP104 / password123');
    console.log('======================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding Error:', error);
    process.exit(1);
  }
};

seedDatabase();
