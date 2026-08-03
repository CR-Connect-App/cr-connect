import express from 'express';
import {
  getComplaints,
  createComplaint,
  resolveComplaint,
} from '../controllers/complaintController.js';
import { protect, requireCRorLR } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getComplaints);
router.post('/', createComplaint);
router.put('/:id/resolve', requireCRorLR, resolveComplaint);

export default router;
