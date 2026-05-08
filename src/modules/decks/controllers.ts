import { Request, Response } from 'express';
import prisma from '../../config/database';
import { cacheDel } from '../../config/redis';

interface DeckRequest extends Request {
  user?: {
    id: number;
    email: string;
    name: string;
  };
}

export const listDecks = async (req: DeckRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;
    const tag = req.query.tag as string;
    const search = req.query.search as string;

    const where: any = { userId };

    if (tag) {
      where.tags = { has: tag };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [decks, total] = await Promise.all([
      prisma.deck.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        skip: offset,
        take: limit,
      }),
      prisma.deck.count({ where }),
    ]);

    res.json({
      decks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error('List decks error:', error);
    res.status(500).json({ error: 'Erro ao listar decks' });
  }
};

export const getDeck = async (req: DeckRequest, res: Response): Promise<void> => {
  try {
    const deckId = parseInt(req.params.id);
    const userId = req.user?.id;

    const deck = await prisma.deck.findUnique({
      where: { id: deckId },
    });

    if (!deck) {
      res.status(404).json({ error: 'Deck não encontrado' });
      return;
    }

    if (deck.userId !== userId && !deck.isPublic) {
      res.status(403).json({ error: 'Acesso negado' });
      return;
    }

    // Get cards count
    const cardsCount = await prisma.card.count({
      where: { deckId },
    });

    // Get statistics by state
    const [newCards, learningCards, reviewCards, dueCards] = await Promise.all([
      prisma.card.count({ where: { deckId, state: 'New' } }),
      prisma.card.count({ where: { deckId, state: 'Learning' } }),
      prisma.card.count({ where: { deckId, state: 'Review' } }),
      prisma.card.count({ where: { deckId, dueDate: { lte: new Date() } } }),
    ]);

    const deckWithStats = {
      ...deck,
      cardsCount,
      statistics: {
        totalCards: cardsCount,
        newCards,
        learningCards,
        reviewCards,
        dueCards,
      },
    };

    res.json(deckWithStats);
  } catch (error: any) {
    console.error('Get deck error:', error);
    res.status(500).json({ error: 'Erro ao obter deck' });
  }
};

export const createDeck = async (req: DeckRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { name, description, tags, coverImageUrl, parentId } = req.body;

    const deck = await prisma.deck.create({
      data: {
        userId,
        name,
        description,
        tags: JSON.stringify(tags || []),
        coverImageUrl,
        parentId: parentId || null,
      },
    });

    // Invalidate cache
    await cacheDel(`decks:${userId}`);

    res.status(201).json(deck);
  } catch (error: any) {
    console.error('Create deck error:', error);
    res.status(500).json({ error: 'Erro ao criar deck' });
  }
};

export const updateDeck = async (req: DeckRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const deckId = parseInt(req.params.id);
    const { name, description, tags, coverImageUrl, parentId, isPublic } = req.body;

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

    const updatedDeck = await prisma.deck.update({
      where: { id: deckId },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(tags && { tags }),
        ...(coverImageUrl !== undefined && { coverImageUrl }),
        ...(parentId !== undefined && { parentId }),
        ...(isPublic !== undefined && { isPublic }),
      },
    });

    // Invalidate cache
    await cacheDel(`decks:${userId}`);

    res.json(updatedDeck);
  } catch (error: any) {
    console.error('Update deck error:', error);
    res.status(500).json({ error: 'Erro ao atualizar deck' });
  }
};

export const deleteDeck = async (req: DeckRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const deckId = parseInt(req.params.id);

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

    await prisma.deck.delete({
      where: { id: deckId },
    });

    // Invalidate cache
    await cacheDel(`decks:${userId}`);

    res.json({ message: 'Deck excluído com sucesso' });
  } catch (error: any) {
    console.error('Delete deck error:', error);
    res.status(500).json({ error: 'Erro ao excluir deck' });
  }
};
