import { Router } from 'express';
import * as deckController from './controllers';
import { authMiddleware } from '../auth/middleware';
import { validate } from '../../utils/validators';

const router = Router();

router.use(authMiddleware);

router.get('/', deckController.listDecks);
router.get('/:id', deckController.getDeck);
router.post('/', validate('deck.create'), deckController.createDeck);
router.put('/:id', deckController.updateDeck);
router.delete('/:id', deckController.deleteDeck);

export default router;
