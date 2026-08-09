import express from 'express';
const router = express.Router();
import { protect } from '../middleware/authMiddleware.js';
import { submitFeedback } from '../controllers/feedbackController.js';

// All feedback routes are protected to ensure identity is verified
router.post('/', protect, submitFeedback);

export default router;
