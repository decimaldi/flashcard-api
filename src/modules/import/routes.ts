import { Router } from 'express';
import * as importController from './controllers';
import { authMiddleware } from '../auth/middleware';

const router = Router();

router.use(authMiddleware);

router.post('/cards', importController.importCards);

export default router;
