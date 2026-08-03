import express from 'express';
import {
  getChatMessages,
  sendChatMessage,
  addReaction,
  deleteChatMessage,
  togglePinChatMessage,
  getPrivateThreads,
  editChatMessage,
} from '../controllers/chatController.js';
import { protect, requireCRorLR } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

// Messages
router.get('/', getChatMessages);
router.post('/', sendChatMessage);

// Private thread inbox for CR/LR
router.get('/threads', requireCRorLR, getPrivateThreads);

// Message actions
router.post('/:id/reaction', addReaction);
router.put('/:id', editChatMessage);
router.delete('/:id', deleteChatMessage);
router.put('/:id/pin', requireCRorLR, togglePinChatMessage);

export default router;
