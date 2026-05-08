import { Router } from 'express';
import * as cardController from './controllers';
import { authMiddleware } from '../auth/middleware';
import { validate } from '../../utils/validators';

const router = Router();

router.use(authMiddleware);

router.get('/', cardController.listCards);
router.get('/:id', cardController.getCard);
router.post('/', validate('card.create'), cardController.createCard);
router.put('/:id', cardController.updateCard);
router.delete('/:id', cardController.deleteCard);
router.post('/:id/review', cardController.createReview);

export default router;
