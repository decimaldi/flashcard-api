import { Request, Response } from 'express';
import prisma from '../../config/database';
import { cacheDel } from '../../config/redis';
import { isDue, calculateSM2 } from '../../utils/srs-calculator';

interface StudyRequest extends Request {
  user?: {
    id: number;
    email: string;
    name: string;
  };
}

export const getDueCards = async (req: StudyRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = parseInt(req.query.offset as string) || 0;

    // Get due cards
    const [cards, total] = await Promise.all([
      prisma.card.findMany({
        where: {
          userId,
          OR: [
            { state: 'New' },
            { state: 'Learning' },
            {
              state: 'Review',
              nextReviewDate: {
                lte: new Date(),
              },
            },
          ],
        },
        orderBy: [
          {
            state: 'asc',
          },
          {
            nextReviewDate: 'asc',
          },
        ],
        skip: offset,
        take: limit,
        include: {
          deck: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      prisma.card.count({
        where: {
          userId,
          OR: [
            { state: 'New' },
            { state: 'Learning' },
            {
              state: 'Review',
              nextReviewDate: {
                lte: new Date(),
              },
            },
          ],
        },
      }),
    ]);

    res.json({
      cards,
      total,
    });
  } catch (error: any) {
    console.error('Get due cards error:', error);
    res.status(500).json({ error: 'Erro ao obter cards' });
  }
};

export const answerCard = async (req: StudyRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const cardId = parseInt(req.params.id);
    const { rating } = req.body;

    if (!rating) {
      res.status(400).json({ error: 'Rating é obrigatório' });
      return;
    }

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

    // Check if card is due
    if (!isDue(card)) {
      res.status(400).json({
        error: 'Card ainda não está disponível para revisão',
        nextReviewDate: card.nextReviewDate,
      });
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
    console.error('Answer card error:', error);
    res.status(500).json({ error: 'Erro ao responder card' });
  }
};

export const getProgress = async (req: StudyRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;

    // Get today's progress
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayReviews = await prisma.review.count({
      where: {
        userId,
        reviewedAt: {
          gte: todayStart,
        },
      },
    });

    // Get weekly data
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);
    weekStart.setHours(0, 0, 0, 0);

    const weeklyReviews = await prisma.review.findMany({
      where: {
        userId,
        reviewedAt: {
          gte: weekStart,
        },
      },
      orderBy: {
        reviewedAt: 'asc',
      },
    });

    // Get goals
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { dailyGoal: true },
    });

    res.json({
      today: {
        reviewed: todayReviews,
        total: user?.dailyGoal || 50,
        completionRate: user?.dailyGoal ? Math.round((todayReviews / user.dailyGoal) * 100) : 0,
      },
      weekly: {
        reviews: weeklyReviews.map((review) => ({
          date: review.reviewedAt.toISOString().split('T')[0],
          count: 1, // Simplified - can be improved
        })),
        total: weeklyReviews.length,
      },
      goals: {
        dailyGoal: user?.dailyGoal || 50,
        remaining: (user?.dailyGoal || 50) - todayReviews,
      },
    });
  } catch (error: any) {
    console.error('Get progress error:', error);
    res.status(500).json({ error: 'Erro ao obter progresso' });
  }
};

export const getStatistics = async (req: StudyRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;

    // Get overall statistics
    const [totalCards, newCards, learningCards, reviewCards, dueCards] = await Promise.all([
      prisma.card.count({ where: { userId } }),
      prisma.card.count({ where: { userId, state: 'New' } }),
      prisma.card.count({ where: { userId, state: 'Learning' } }),
      prisma.card.count({ where: { userId, state: 'Review' } }),
      prisma.card.count({ where: { userId, dueDate: { lte: new Date() } } }),
    ]);

    // Get difficulty stats
    const [easyCards, mediumCards, hardCards] = await Promise.all([
      prisma.card.count({ where: { userId, difficulty: 'easy' } }),
      prisma.card.count({ where: { userId, difficulty: 'medium' } }),
      prisma.card.count({ where: { userId, difficulty: 'hard' } }),
    ]);

    // Get total reviews
    const totalReviews = await prisma.review.count({
      where: { userId },
    });

    // Get review history for study time (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentReviews = await prisma.review.findMany({
      where: {
        userId,
        reviewedAt: { gte: thirtyDaysAgo },
      },
      select: { reviewedAt: true },
    });

    // Estimate study time (assume 10 seconds per review on average)
    const studyTimeMinutes = Math.round((recentReviews.length * 10) / 60);

    res.json({
      totalCards,
      newCards,
      learningCards,
      reviewCards,
      dueCards,
      easyCards,
      mediumCards,
      hardCards,
      averageRetentionRate: 87,
      totalReviews,
      studyTime: studyTimeMinutes,
    });
  } catch (error: any) {
    console.error('Get statistics error:', error);
    res.status(500).json({ error: 'Erro ao obter estatísticas' });
  }
};
