import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'cr_connect_secret_fallback_key');

    if (decoded.role === 'superadmin') {
      const admin = await Admin.findById(decoded.id).select('-password');
      if (!admin) {
        return res.status(401).json({ success: false, message: 'Admin account not found' });
      }
      req.user = admin;
      req.userType = 'admin';
      req.role = 'superadmin';
      return next();
    } else {
      const user = await User.findById(decoded.id)
        .populate('collegeId', 'name code')
        .populate('branchId', 'name code')
        .populate('divisionId', 'name semester roomNo')
        .select('-password');

      if (!user || !user.isActive) {
        return res.status(401).json({ success: false, message: 'User account not found or disabled' });
      }
      req.user = user;
      req.userType = 'user';
      req.role = user.role; // 'student', 'cr', 'lr'
      return next();
    }
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token', error: err.message });
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.role !== 'superadmin') {
    return res.status(403).json({ success: false, message: 'Access denied: Super Admin only' });
  }
  next();
};

export const requireCRorLR = (req, res, next) => {
  if (req.role === 'superadmin' || req.role === 'cr' || req.role === 'lr') {
    return next();
  }
  return res.status(403).json({ success: false, message: 'Access denied: CR or LR permissions required' });
};

export const requireLR = (req, res, next) => {
  if (req.role === 'superadmin' || req.role === 'lr') {
    return next();
  }
  return res.status(403).json({ success: false, message: 'Access denied: Ladies Representative (LR) only' });
};

export const requireFemaleStudentOrLR = (req, res, next) => {
  if (req.role === 'superadmin' || req.role === 'lr') {
    return next();
  }
  if (req.user && req.user.gender === 'female') {
    return next();
  }
  return res.status(403).json({ success: false, message: 'Access restricted to female students & Ladies Representative' });
};
