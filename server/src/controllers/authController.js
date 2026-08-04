import Admin from '../models/Admin.js';
import User from '../models/User.js';
import Division from '../models/Division.js';
import { generateToken } from '../utils/token.js';

// Super Admin Login
export const adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username/Email and password are required' });
    }

    const query = username.toLowerCase().trim();
    const admin = await Admin.findOne({
      $or: [{ username: query }, { email: query }],
    });
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }

    const isMatch = await admin.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }

    const token = generateToken({ id: admin._id, role: 'superadmin' });
    const adminPayload = {
      id: admin._id,
      username: admin.username,
      email: admin.email,
      name: admin.name,
      role: 'superadmin',
    };

    res.json({
      success: true,
      token,
      user: adminPayload,
      admin: adminPayload,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Student / CR / LR Login (Roll Number + Password)
export const studentLogin = async (req, res) => {
  try {
    const { rollNo, password } = req.body;
    if (!rollNo || !password) {
      return res.status(400).json({ success: false, message: 'Roll Number and password are required' });
    }

    const cleanRollNo = rollNo.toUpperCase().trim();
    const user = await User.findOne({ rollNo: cleanRollNo })
      .populate('collegeId', 'name code')
      .populate('branchId', 'name code')
      .populate('divisionId', 'name semester roomNo crId lrId');

    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Invalid Roll Number or account inactive' });
    }

    let isMatch = await user.matchPassword(password);
    // Support default password = Roll Number or DOB
    if (!isMatch && (password.trim().toUpperCase() === user.rollNo.toUpperCase() || password.trim() === user.dob)) {
      isMatch = true;
    }

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid password. Default is your Roll Number (e.g. ' + user.rollNo + ')' });
    }

    const token = generateToken({ id: user._id, role: user.role });

    res.json({
      success: true,
      token,
      isFirstLogin: user.isFirstLogin,
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        rollNo: user.rollNo,
        dob: user.dob,
        gender: user.gender,
        role: user.role,
        semester: user.semester,
        college: user.collegeId,
        collegeId: user.collegeId,
        branch: user.branchId,
        branchId: user.branchId,
        division: user.divisionId,
        divisionId: user.divisionId,
        avatar: user.avatar,
        isFirstLogin: user.isFirstLogin,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Force Password Change on First Login
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, oldPassword, newPassword } = req.body;
    const pwdToCheck = currentPassword || oldPassword;

    if (!newPassword || newPassword.length < 4) {
      return res.status(400).json({ success: false, message: 'New password must be at least 4 characters' });
    }

    const user = await User.findById(req.user._id)
      .populate('collegeId', 'name code')
      .populate('branchId', 'name code')
      .populate('divisionId', 'name semester roomNo crId lrId');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // If not first login, verify current password
    if (!user.isFirstLogin && pwdToCheck) {
      const isMatch = await user.matchPassword(pwdToCheck);
      if (!isMatch && pwdToCheck.trim().toUpperCase() !== user.rollNo.toUpperCase() && pwdToCheck.trim() !== user.dob) {
        return res.status(400).json({ success: false, message: 'Current password is incorrect' });
      }
    }

    user.password = newPassword;
    user.isFirstLogin = false;
    await user.save();

    res.json({
      success: true,
      message: 'Password updated successfully! Welcome to CR Connect.',
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        rollNo: user.rollNo,
        dob: user.dob,
        gender: user.gender,
        role: user.role,
        semester: user.semester,
        college: user.collegeId,
        collegeId: user.collegeId,
        branch: user.branchId,
        branchId: user.branchId,
        division: user.divisionId,
        divisionId: user.divisionId,
        avatar: user.avatar,
        isFirstLogin: false,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get Current Profile
export const getMe = async (req, res) => {
  try {
    if (req.role === 'superadmin') {
      return res.json({
        success: true,
        user: {
          id: req.user._id,
          username: req.user.username,
          name: req.user.name,
          role: 'superadmin',
        },
      });
    }

    const user = await User.findById(req.user._id)
      .populate('collegeId', 'name code')
      .populate('branchId', 'name code')
      .populate('divisionId', 'name semester roomNo crId lrId')
      .select('-password');

    res.json({
      success: true,
      user,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Quick Demo Login helper for 1-Click Evaluation
export const demoLogin = async (req, res) => {
  try {
    const { role } = req.body; // 'superadmin', 'cr', 'lr', 'student'

    if (role === 'superadmin') {
      let admin = await Admin.findOne();
      if (!admin) {
        return res.status(404).json({ success: false, message: 'Admin not seeded yet' });
      }
      const token = generateToken({ id: admin._id, role: 'superadmin' });
      return res.json({
        success: true,
        token,
        user: { id: admin._id, username: admin.username, name: admin.name, role: 'superadmin' },
      });
    }

    let user;
    if (role === 'cr') {
      user = await User.findOne({ role: 'cr' })
        .populate('collegeId', 'name code')
        .populate('branchId', 'name code')
        .populate('divisionId', 'name semester roomNo crId lrId');
    } else if (role === 'lr') {
      user = await User.findOne({ role: 'lr' })
        .populate('collegeId', 'name code')
        .populate('branchId', 'name code')
        .populate('divisionId', 'name semester roomNo crId lrId');
    } else {
      user = await User.findOne({ role: 'student' })
        .populate('collegeId', 'name code')
        .populate('branchId', 'name code')
        .populate('divisionId', 'name semester roomNo crId lrId');
    }

    if (!user) {
      return res.status(404).json({ success: false, message: `No demo ${role} found. Please run seeder.` });
    }

    const token = generateToken({ id: user._id, role: user.role });
    res.json({
      success: true,
      token,
      isFirstLogin: user.isFirstLogin,
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        rollNo: user.rollNo,
        dob: user.dob,
        gender: user.gender,
        role: user.role,
        semester: user.semester,
        college: user.collegeId,
        collegeId: user.collegeId,
        branch: user.branchId,
        branchId: user.branchId,
        division: user.divisionId,
        divisionId: user.divisionId,
        avatar: user.avatar,
        isFirstLogin: user.isFirstLogin,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
