import express from 'express';
import {
  getPrivateQueries,
  createPrivateQuery,
  sendMessageToQuery,
  updateQueryStatus,
  getDiscussions,
  createDiscussion,
  addAnswer,
  moderateDiscussion,
} from '../controllers/queryController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

// Private queries
router.get('/private', getPrivateQueries);
router.post('/private', createPrivateQuery);
router.post('/private/:id/messages', sendMessageToQuery);
router.put('/private/:id/status', updateQueryStatus);

// Public discussions
router.get('/discussions', getDiscussions);
router.post('/discussions', createDiscussion);
router.post('/discussions/:id/answers', addAnswer);
router.put('/discussions/:id/moderate', moderateDiscussion);

export default router;
