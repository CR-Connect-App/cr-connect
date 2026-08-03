import express from 'express';
import {
  getResources,
  createResource,
  deleteResource,
} from '../controllers/resourceController.js';
import { protect, requireCRorLR } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router.get('/', getResources);
router.post('/', requireCRorLR, upload.single('file'), createResource);
router.delete('/:id', requireCRorLR, deleteResource);

export default router;
