import { Request, Response } from 'express';
import prisma from '../../config/database';
import { cacheDel } from '../../config/redis';
import { calculateSM2 } from '../../utils/srs-calculator';

interface CardRequest extends Request {
  user?: {
    id: number;
    email: string;
    name: string;
  };
}

export const listCards = async (req: CardRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const deckId = parseInt(req.query.deckId as string);
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;
    const state = req.query.state as string;

    const where: any = { userId };

    if (deckId) {
      where.deckId = deckId;
    }

    if (state) {
      where.state = state;
    }

    const [cards, total] = await Promise.all([
      prisma.card.findMany({
        where,
        orderBy: { nextReviewDate: 'asc' },
        skip: offset,
        take: limit,
      }),
      prisma.card.count({ where }),
    ]);

    res.json({
      cards,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error('List cards error:', error);
    res.status(500).json({ error: 'Erro ao listar cards' });
  }
};

export const getCard = async (req: CardRequest, res: Response): Promise<void> => {
  try {
    const cardId = parseInt(req.params.id);
    const userId = req.user?.id;

    const card = await prisma.card.findUnique({
      where: { id: cardId },
      include: { deck: true },
    });

    if (!card) {
      res.status(404).json({ error: 'Card não encontrado' });
      return;
    }

    if (card.userId !== userId) {
      res.status(403).json({ error: 'Acesso negado' });
      return;
    }

    res.json(card);
  } catch (error: any) {
    console.error('Get card error:', error);
    res.status(500).json({ error: 'Erro ao obter card' });
  }
};

export const createCard = async (req: CardRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const deckId = parseInt(req.body.deckId);
    const { front, back, word, translation, ipa, audioUrl, imageUrl, examples, notes, tags, difficulty } = req.body;

    // Check deck ownership
    const deck = await prisma.deck.findUnique({
      where: { id: deckId },
    });

    if (!deck) {
      res.status(404).json({ error: 'Deck não encontrado' });
      return;
    }

    if (deck.userId !== userId) {
      res.status(403).json({ error: 'Acesso negado' });
      return;
    }

    const card = await prisma.card.create({
      data: {
        userId,
        deckId,
        front,
        back,
        word: word || front,
        translation: translation || back,
        ipa,
        audioUrl,
        imageUrl,
        examples: JSON.stringify(examples || []),
        notes,
        tags: JSON.stringify(tags || []),
        difficulty: difficulty || 'medium',
        state: 'New',
        nextReviewDate: new Date(),
        dueDate: new Date(),
      },
    });

    // Invalidate cache
    await cacheDel(`decks:${userId}`);

    res.status(201).json(card);
  } catch (error: any) {
    console.error('Create card error:', error);
    res.status(500).json({ error: 'Erro ao criar card' });
  }
};

export const updateCard = async (req: CardRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const cardId = parseInt(req.params.id);
    const { front, back, word, translation, ipa, audioUrl, imageUrl, examples, notes, tags, difficulty } = req.body;

    const card = await prisma.card.findUnique({
      where: { id: cardId },
    });

    if (!card) {
      res.status(404).json({ error: 'Card não encontrado' });
      return;
    }

    if (card.userId !== userId) {
      res.status(403).json({ error: 'Acesso negado' });
      return;
    }

    const updatedCard = await prisma.card.update({
      where: { id: cardId },
      data: {
        ...(front !== undefined && { front }),
        ...(back !== undefined && { back }),
        ...(word !== undefined && { word }),
        ...(translation !== undefined && { translation }),
        ...(ipa !== undefined && { ipa }),
        ...(audioUrl !== undefined && { audioUrl }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(examples !== undefined && { examples }),
        ...(notes !== undefined && { notes }),
        ...(tags !== undefined && { tags }),
        ...(difficulty !== undefined && { difficulty }),
      },
    });

    // Invalidate cache
    await cacheDel(`decks:${userId}`);

    res.json(updatedCard);
  } catch (error: any) {
    console.error('Update card error:', error);
    res.status(500).json({ error: 'Erro ao atualizar card' });
  }
};

export const deleteCard = async (req: CardRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const cardId = parseInt(req.params.id);

    const card = await prisma.card.findUnique({
      where: { id: cardId },
    });

    if (!card) {
      res.status(404).json({ error: 'Card não encontrado' });
      return;
    }

    if (card.userId !== userId) {
      res.status(403).json({ error: 'Acesso negado' });
      return;
    }

    await prisma.card.delete({
      where: { id: cardId },
    });

    // Invalidate cache
    await cacheDel(`decks:${userId}`);

    res.json({ message: 'Card excluído com sucesso' });
  } catch (error: any) {
    console.error('Delete card error:', error);
    res.status(500).json({ error: 'Erro ao excluir card' });
  }
};

export const createReview = async (req: CardRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const cardId = parseInt(req.params.id);
    const { rating } = req.body;

    // Get card
    const card = await prisma.card.findUnique({
      where: { id: cardId },
    });

    if (!card) {
      res.status(404).json({ error: 'Card não encontrado' });
      return;
    }

    if (card.userId !== userId) {
      res.status(403).json({ error: 'Acesso negado' });
      return;
    }

    // Calculate SRS
    const currentState = {
      state: card.state as any,
      interval: card.interval,
      easeFactor: card.easeFactor,
      repetition: card.repetition,
      nextReviewDate: card.nextReviewDate ? new Date(card.nextReviewDate) : new Date(),
    };

    const sm2Result = calculateSM2(currentState, rating);

    // Update card
    const updatedCard = await prisma.card.update({
      where: { id: cardId },
      data: {
        state: sm2Result.state,
        interval: sm2Result.interval,
        easeFactor: sm2Result.easeFactor,
        repetition: sm2Result.repetition,
        nextReviewDate: sm2Result.nextReviewDate,
        dueDate: sm2Result.nextReviewDate || new Date(),
      },
    });

    // Create review record
    await prisma.review.create({
      data: {
        userId: card.userId,
        cardId: card.id,
        rating,
        intervalAfter: sm2Result.interval,
        easeFactorAfter: sm2Result.easeFactor,
        reviewedAt: new Date(),
      },
    });

    // Invalidate cache
    await cacheDel(`decks:${userId}`);

    res.json({
      card: updatedCard,
      interval: sm2Result.interval,
      easeFactor: sm2Result.easeFactor,
      nextReviewDate: sm2Result.nextReviewDate,
    });
  } catch (error: any) {
    console.error('Create review error:', error);
    res.status(500).json({ error: 'Erro ao criar revisão' });
  }
};
