import express from 'express';
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  registerFCMToken,
  deleteFCMToken,
} from '../controllers/notificationController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getNotifications);
router.post('/fcm-token', registerFCMToken);
router.delete('/fcm-token', deleteFCMToken);
router.put('/:id/read', markAsRead);
router.put('/read-all', markAllAsRead);

export default router;
