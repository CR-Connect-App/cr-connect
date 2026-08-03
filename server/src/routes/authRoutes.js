import express from 'express';
import { adminLogin, studentLogin, changePassword, getMe, demoLogin } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/admin/login', adminLogin);
router.post('/admin-login', adminLogin);
router.post('/adminLogin', adminLogin);
router.post('/login', studentLogin);
router.post('/demo-login', demoLogin);
router.post('/change-password', protect, changePassword);
router.get('/me', protect, getMe);

export default router;
