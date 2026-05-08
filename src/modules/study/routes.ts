import { Router } from 'express';
import * as studyController from './controllers';
import { authMiddleware } from '../auth/middleware';

const router = Router();

router.use(authMiddleware);

router.get('/due', studyController.getDueCards);
router.post('/answer', studyController.answerCard);
router.get('/progress', studyController.getProgress);
router.get('/statistics', studyController.getStatistics);

export default router;
