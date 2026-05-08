import { Router } from 'express';
import * as authController from './controllers';
import { validate } from '../../utils/validators';

const router = Router();

router.post('/register', validate('auth.register'), authController.register);
router.post('/login', validate('auth.login'), authController.login);
router.post('/logout', authController.logout);
router.post('/refresh-token', authController.refreshToken);

export default router;
