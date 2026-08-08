import College from '../models/College.js';
import Branch from '../models/Branch.js';
import Division from '../models/Division.js';
import User from '../models/User.js';
import Note from '../models/Note.js';
import Announcement from '../models/Announcement.js';
import Subject from '../models/Subject.js';

// Global Analytics Overview
export const getAdminStats = async (req, res) => {
  try {
    const [
      collegesCount,
      branchesCount,
      divisionsCount,
      studentsCount,
      crCount,
      lrCount,
      notesCount,
      announcementsCount,
    ] = await Promise.all([
      College.countDocuments(),
      Branch.countDocuments(),
      Division.countDocuments(),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'cr' }),
      User.countDocuments({ role: 'lr' }),
      Note.countDocuments(),
      Announcement.countDocuments(),
    ]);

    res.json({
      success: true,
      stats: {
        colleges: collegesCount,
        branches: branchesCount,
        divisions: divisionsCount,
        students: studentsCount,
        crs: crCount,
        lrs: lrCount,
        notes: notesCount,
        announcements: announcementsCount,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ---------------- COLLEGE MANAGEMENT ----------------
export const getColleges = async (req, res) => {
  try {
    const colleges = await College.find().sort({ createdAt: -1 });
    res.json({ success: true, colleges });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createCollege = async (req, res) => {
  try {
    const { name, code, city, state, logo } = req.body;
    if (!name || !code) {
      return res.status(400).json({ success: false, message: 'College name and code are required' });
    }

    const exists = await College.findOne({ code: code.toUpperCase().trim() });
    if (exists) {
      return res.status(400).json({ success: false, message: 'College code already exists' });
    }

    const college = await College.create({
      name: name.trim(),
      code: code.toUpperCase().trim(),
      city: city || '',
      state: state || '',
      logo: logo || '',
    });

    res.status(201).json({ success: true, college });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateCollege = async (req, res) => {
  try {
    const { name, code, city, state, isActive } = req.body;
    const college = await College.findByIdAndUpdate(
      req.params.id,
      { name, code: code?.toUpperCase(), city, state, isActive },
      { new: true }
    );
    if (!college) return res.status(404).json({ success: false, message: 'College not found' });
    res.json({ success: true, college });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteCollege = async (req, res) => {
  try {
    const college = await College.findByIdAndDelete(req.params.id);
    if (!college) return res.status(404).json({ success: false, message: 'College not found' });
    // Also delete associated branches, divisions, and users
    await Branch.deleteMany({ collegeId: req.params.id });
    await Division.deleteMany({ collegeId: req.params.id });
    await User.deleteMany({ collegeId: req.params.id });
    res.json({ success: true, message: 'College and associated data removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ---------------- BRANCH MANAGEMENT ----------------
export const getBranches = async (req, res) => {
  try {
    const filter = req.query.collegeId ? { collegeId: req.query.collegeId } : {};
    const branches = await Branch.find(filter).populate('collegeId', 'name code').sort({ name: 1 });
    res.json({ success: true, branches });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createBranch = async (req, res) => {
  try {
    const { collegeId, name, code, description, durationYears } = req.body;
    if (!collegeId || !name || !code) {
      return res.status(400).json({ success: false, message: 'College, Branch name, and code are required' });
    }

    const branch = await Branch.create({
      collegeId,
      name: name.trim(),
      code: code.toUpperCase().trim(),
      description: description || '',
      durationYears: durationYears || 4,
    });

    res.status(201).json({ success: true, branch });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateBranch = async (req, res) => {
  try {
    const { name, code, description, durationYears } = req.body;
    const branch = await Branch.findByIdAndUpdate(
      req.params.id,
      { name, code: code?.toUpperCase(), description, durationYears },
      { new: true }
    );
    if (!branch) return res.status(404).json({ success: false, message: 'Branch not found' });
    res.json({ success: true, branch });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteBranch = async (req, res) => {
  try {
    const branch = await Branch.findByIdAndDelete(req.params.id);
    if (!branch) return res.status(404).json({ success: false, message: 'Branch not found' });
    await Division.deleteMany({ branchId: req.params.id });
    await User.deleteMany({ branchId: req.params.id });
    res.json({ success: true, message: 'Branch removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ---------------- DIVISION MANAGEMENT ----------------
export const getDivisions = async (req, res) => {
  try {
    const filter = {};
    if (req.query.collegeId) filter.collegeId = req.query.collegeId;
    if (req.query.branchId) filter.branchId = req.query.branchId;
    if (req.query.semester) filter.semester = Number(req.query.semester);

    const divisions = await Division.find(filter)
      .populate('collegeId', 'name code')
      .populate('branchId', 'name code')
      .populate('crId', 'name rollNo gender email')
      .populate('lrId', 'name rollNo gender email')
      .sort({ semester: 1, name: 1 });

    res.json({ success: true, divisions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createDivision = async (req, res) => {
  try {
    const { branchId, collegeId, name, semester, academicYear, roomNo } = req.body;
    if (!branchId || !collegeId || !name || !semester) {
      return res.status(400).json({ success: false, message: 'Branch, College, Name, and Semester are required' });
    }

    const division = await Division.create({
      branchId,
      collegeId,
      name: name.toUpperCase().trim(),
      semester: Number(semester),
      academicYear: academicYear || '2025-2026',
      roomNo: roomNo || '',
    });

    res.status(201).json({ success: true, division });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateDivision = async (req, res) => {
  try {
    const { name, semester, academicYear, roomNo } = req.body;
    const division = await Division.findByIdAndUpdate(
      req.params.id,
      { name: name?.toUpperCase(), semester, academicYear, roomNo },
      { new: true }
    );
    if (!division) return res.status(404).json({ success: false, message: 'Division not found' });
    res.json({ success: true, division });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteDivision = async (req, res) => {
  try {
    const division = await Division.findByIdAndDelete(req.params.id);
    if (!division) return res.status(404).json({ success: false, message: 'Division not found' });
    await User.deleteMany({ divisionId: req.params.id });
    res.json({ success: true, message: 'Division removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ---------------- CR / LR ASSIGNMENT ----------------
export const assignRepresentative = async (req, res) => {
  try {
    const divisionId = req.body.divisionId || req.params.id;
    const userId = req.body.userId || req.body.studentId;
    const roleType = (req.body.roleType || req.body.role || '').toLowerCase(); // roleType: 'cr' or 'lr'
    if (!divisionId || !userId || !roleType) {
      return res.status(400).json({ success: false, message: 'divisionId, userId, and roleType are required' });
    }

    const division = await Division.findById(divisionId);
    if (!division) return res.status(404).json({ success: false, message: 'Division not found' });

    const newRep = await User.findById(userId);
    if (!newRep) return res.status(404).json({ success: false, message: 'Selected user not found' });

    if (roleType === 'lr' && newRep.gender !== 'female') {
      return res.status(400).json({ success: false, message: 'Ladies Representative (LR) must be a female student' });
    }

    if (roleType === 'cr') {
      // If previous CR existed, demote to student
      if (division.crId && division.crId.toString() !== userId) {
        await User.findByIdAndUpdate(division.crId, { role: 'student' });
      }
      division.crId = userId;
      newRep.role = 'cr';
    } else if (roleType === 'lr') {
      // If previous LR existed, demote to student
      if (division.lrId && division.lrId.toString() !== userId) {
        await User.findByIdAndUpdate(division.lrId, { role: 'student' });
      }
      division.lrId = userId;
      newRep.role = 'lr';
    }

    await division.save();
    await newRep.save();

    res.json({
      success: true,
      message: `${roleType.toUpperCase()} successfully assigned to ${newRep.name}`,
      division,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const removeRepresentative = async (req, res) => {
  try {
    const divisionId = req.body.divisionId || req.params.id;
    const roleType = (req.body.roleType || req.body.role || '').toLowerCase();
    const division = await Division.findById(divisionId);
    if (!division) return res.status(404).json({ success: false, message: 'Division not found' });

    if (roleType === 'cr' && division.crId) {
      await User.findByIdAndUpdate(division.crId, { role: 'student' });
      division.crId = null;
    } else if (roleType === 'lr' && division.lrId) {
      await User.findByIdAndUpdate(division.lrId, { role: 'student' });
      division.lrId = null;
    }

    await division.save();
    res.json({ success: true, message: `${roleType.toUpperCase()} removed successfully`, division });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ---------------- STUDENT MANAGEMENT ----------------
export const getStudents = async (req, res) => {
  try {
    const filter = {};
    if (req.query.divisionId) filter.divisionId = req.query.divisionId;
    if (req.query.branchId) filter.branchId = req.query.branchId;
    if (req.query.collegeId) filter.collegeId = req.query.collegeId;
    if (req.query.role) filter.role = req.query.role;

    const students = await User.find(filter)
      .populate('collegeId', 'name code')
      .populate('branchId', 'name code')
      .populate('divisionId', 'name semester')
      .sort({ rollNo: 1 });

    res.json({ success: true, count: students.length, students });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createStudent = async (req, res) => {
  try {
    const { name, rollNo, dob, gender, collegeId, branchId, divisionId, semester, email, phone, srNo } = req.body;
    if (!name || !rollNo || !collegeId || !branchId || !divisionId || !semester) {
      return res.status(400).json({ success: false, message: 'Name, Roll Number, and Division are required' });
    }

    const formattedRollNo = rollNo.toUpperCase().trim();
    const exists = await User.findOne({ collegeId, rollNo: formattedRollNo });
    if (exists) {
      return res.status(400).json({ success: false, message: `Student with Roll No ${formattedRollNo} already exists in this college` });
    }

    // Default password = Roll Number (e.g. TY2627CPE001)
    const student = await User.create({
      name: name.trim(),
      rollNo: formattedRollNo,
      srNo: srNo ? Number(srNo) : undefined,
      dob: dob?.trim() || '',
      password: formattedRollNo, // Default password = Roll Number, Pre-save hook hashes it
      gender: gender ? gender.toLowerCase() : 'unspecified',
      collegeId,
      branchId,
      divisionId,
      semester: Number(semester),
      email: email || '',
      phone: phone || '',
      isFirstLogin: true,
      role: 'student',
    });

    res.status(201).json({ success: true, student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const bulkImportStudents = async (req, res) => {
  try {
    const { collegeId, branchId, divisionId, semester, students } = req.body;
    if (!collegeId || !branchId || !divisionId || !students || !Array.isArray(students) || students.length === 0) {
      return res.status(400).json({ success: false, message: 'College, Branch, Division, and student records are required' });
    }

    const division = await Division.findById(divisionId);
    if (!division) {
      return res.status(404).json({ success: false, message: 'Selected division not found' });
    }

    const targetSemester = semester ? Number(semester) : division.semester;

    // Fetch existing roll numbers for this college in one fast query
    const rollNos = students
      .map((s) => (s.rollNo || s.roll_no || s['Roll No'] || s['rollNo'] || '').toString().toUpperCase().trim())
      .filter(Boolean);
    const existingUsers = await User.find({ collegeId, rollNo: { $in: rollNos } }, 'rollNo');
    const existingRollSet = new Set(existingUsers.map((u) => u.rollNo.toUpperCase().trim()));

    const imported = [];
    const skipped = [];
    const errors = [];
    const validStudentsToCreate = [];

    const allowedGenders = ['male', 'female', 'other'];

    for (const item of students) {
      const rollNo = (item.rollNo || item.roll_no || item['Roll No'] || item['rollNo'] || '').toString().toUpperCase().trim();
      const studentName = (item.studentName || item.name || item['Student Name'] || item['studentName'] || item['Name'] || '').toString().trim();
      const rawSr = item.srNo !== undefined ? item.srNo : item.sr_no !== undefined ? item.sr_no : item['Sr. No.'] !== undefined ? item['Sr. No.'] : item['Sr No'];
      const srNo = rawSr !== undefined && rawSr !== '' ? Number(rawSr) : undefined;
      const rawGender = (item.gender || item.Sex || item.sex || item['Gender'] || '').toString().trim().toLowerCase();

      if (!rollNo || !studentName) {
        errors.push({ item, srNo, rollNo, studentName, reason: 'Missing Roll No or Student Name' });
        continue;
      }

      let normalizedGender = '';
      if (['male', 'm', 'm.', 'boy', 'man'].includes(rawGender)) {
        normalizedGender = 'male';
      } else if (['female', 'f', 'f.', 'girl', 'woman'].includes(rawGender)) {
        normalizedGender = 'female';
      } else if (['other', 'others', 'o', 'non-binary', 'transgender'].includes(rawGender)) {
        normalizedGender = 'other';
      }

      if (!allowedGenders.includes(normalizedGender)) {
        errors.push({
          srNo,
          rollNo,
          studentName,
          reason: rawGender
            ? `Invalid Gender "${item.gender}" (Must be Male, Female, or Other)`
            : 'Gender is required (Male, Female, or Other)',
        });
        continue;
      }

      if (existingRollSet.has(rollNo)) {
        skipped.push({ srNo, rollNo, studentName, reason: 'Roll No already exists in college' });
        continue;
      }

      // Add to set to avoid duplicates within same uploaded batch
      existingRollSet.add(rollNo);

      validStudentsToCreate.push({
        name: studentName,
        rollNo,
        srNo: !isNaN(srNo) ? srNo : undefined,
        dob: item.dob || item.birthDate || '',
        gender: normalizedGender,
        collegeId,
        branchId,
        divisionId,
        semester: targetSemester,
        password: rollNo, // Default password = Roll Number (hashed on save)
        isFirstLogin: true,
        role: 'student',
      });
    }

    // Process concurrent batches of 20 for maximum speed (< 1s for 100 students)
    const chunkSize = 20;
    for (let i = 0; i < validStudentsToCreate.length; i += chunkSize) {
      const chunk = validStudentsToCreate.slice(i, i + chunkSize);
      const batchResults = await Promise.all(
        chunk.map(async (stData) => {
          try {
            const user = new User(stData);
            await user.save();
            return {
              _id: user._id,
              srNo: user.srNo,
              rollNo: user.rollNo,
              name: user.name,
              gender: user.gender,
              defaultPassword: user.rollNo,
              divisionId: user.divisionId,
              semester: user.semester,
            };
          } catch (err) {
            errors.push({ rollNo: stData.rollNo, studentName: stData.name, reason: err.message });
            return null;
          }
        })
      );
      batchResults.filter(Boolean).forEach((u) => imported.push(u));
    }

    res.status(201).json({
      success: true,
      message: `Successfully imported ${imported.length} students. ${skipped.length} skipped. ${errors.length} invalid.`,
      importedCount: imported.length,
      skippedCount: skipped.length,
      errorCount: errors.length,
      students: imported,
      skipped,
      errors,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateStudent = async (req, res) => {
  try {
    const { name, dob, gender, semester, email, phone, divisionId, branchId } = req.body;
    const student = await User.findByIdAndUpdate(
      req.params.id,
      { name, dob, gender, semester, email, phone, divisionId, branchId },
      { new: true }
    );
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteStudent = async (req, res) => {
  try {
    const student = await User.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const resetStudentPassword = async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    // Reset password back to Roll Number and set isFirstLogin = true
    student.password = student.rollNo.toUpperCase().trim();
    student.isFirstLogin = true;
    await student.save();

    res.json({ success: true, message: `Password reset to default Roll Number (${student.rollNo})` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Semester Promotion
export const promoteSemester = async (req, res) => {
  try {
    const { divisionId, targetSemester } = req.body;
    if (!divisionId || !targetSemester) {
      return res.status(400).json({ success: false, message: 'divisionId and targetSemester are required' });
    }

    const division = await Division.findById(divisionId);
    if (!division) return res.status(404).json({ success: false, message: 'Division not found' });

    division.semester = Number(targetSemester);
    await division.save();

    // Update all students in this division
    const result = await User.updateMany(
      { divisionId: division._id },
      { semester: Number(targetSemester) }
    );

    res.json({
      success: true,
      message: `Promoted division to Semester ${targetSemester}. Updated ${result.modifiedCount} students.`,
      division,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ---------------- SUBJECT MANAGEMENT ----------------
export const getSubjects = async (req, res) => {
  try {
    const filter = {};
    if (req.query.branchId) filter.branchId = req.query.branchId;
    if (req.query.semester) filter.semester = Number(req.query.semester);

    const subjects = await Subject.find(filter)
      .populate('branchId', 'name code')
      .sort({ semester: 1, name: 1 });

    res.json({ success: true, count: subjects.length, subjects });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createSubject = async (req, res) => {
  try {
    const { name, code, branchId, semester, totalUnits, facultyName } = req.body;
    if (!name || !code || !branchId || !semester) {
      return res.status(400).json({ success: false, message: 'Name, code, branchId, and semester are required' });
    }

    const exists = await Subject.findOne({
      branchId,
      semester: Number(semester),
      code: code.toUpperCase().trim(),
    });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Subject with this code already exists for this semester' });
    }

    const subject = await Subject.create({
      name: name.trim(),
      code: code.toUpperCase().trim(),
      branchId,
      semester: Number(semester),
      totalUnits: totalUnits ? Number(totalUnits) : 5,
      facultyName: facultyName || '',
    });

    res.status(201).json({ success: true, subject });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateSubject = async (req, res) => {
  try {
    const { name, code, totalUnits, facultyName, semester } = req.body;
    const subject = await Subject.findByIdAndUpdate(
      req.params.id,
      { name, code, totalUnits, facultyName, semester },
      { new: true }
    );
    if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });
    res.json({ success: true, subject });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findByIdAndDelete(req.params.id);
    if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });
    res.json({ success: true, message: 'Subject deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
