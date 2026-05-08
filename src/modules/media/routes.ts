import { Router } from 'express';
import * as mediaController from './controllers';
import { authMiddleware } from '../auth/middleware';

const router = Router();

router.use(authMiddleware);

router.post('/upload-audio', mediaController.uploadAudio);
router.post('/generate-audio', mediaController.generateAudio);
router.post('/upload-image', mediaController.uploadImage);

export default router;
