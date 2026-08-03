import express from 'express';
import {
  getAssignments,
  createAssignment,
  submitAssignment,
} from '../controllers/assignmentController.js';
import { protect, requireCRorLR } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router.get('/', getAssignments);
router.post('/', requireCRorLR, upload.array('attachments', 3), createAssignment);
router.post('/:id/submit', upload.single('submissionFile'), submitAssignment);

export default router;
