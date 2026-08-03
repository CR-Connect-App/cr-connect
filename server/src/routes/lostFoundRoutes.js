import express from 'express';
import {
  getLostFoundItems,
  createLostFoundItem,
  claimOrResolveItem,
} from '../controllers/lostFoundController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router.get('/', getLostFoundItems);
router.post('/', upload.single('image'), createLostFoundItem);
router.put('/:id/status', claimOrResolveItem);

export default router;
