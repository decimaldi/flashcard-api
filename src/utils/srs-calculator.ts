import { Prisma } from '@prisma/client';

export interface SRSState {
  state: 'New' | 'Learning' | 'Review' | 'Easy' | 'Hard';
  interval: number;
  easeFactor: number;
  repetition: number;
  nextReviewDate: Date;
}

export function calculateSM2(
  currentState: SRSState,
  rating: 'easy' | 'good' | 'hard' | 'again'
): SRSState {
  const now = new Date();
  let newInterval: number;
  let newEaseFactor: number;

  if (currentState.state === 'New') {
    // Primeiro aprendizado
    newInterval = 0; // Deve ser estudado hoje
    newEaseFactor = 2.5;
    return {
      state: 'Learning',
      interval: newInterval,
      easeFactor: newEaseFactor,
      repetition: 1,
      nextReviewDate: now,
    };
  }

  if (currentState.state === 'Learning') {
    if (rating === 'again') {
      return {
        ...currentState,
        state: 'Learning',
        repetition: currentState.repetition,
        interval: 0,
        nextReviewDate: now,
      };
    }

    const newRepetition = currentState.repetition + 1;

    if (currentState.repetition < 4) {
      const intervals = [0.25, 0.5, 1];
      newInterval = intervals[currentState.repetition - 1] || 0.25;
      newEaseFactor = 2.5;
      return {
        ...currentState,
        state: 'Learning',
        interval: newInterval,
        easeFactor: newEaseFactor,
        repetition: newRepetition,
        nextReviewDate: addDays(now, newInterval),
      };
    }

    newInterval = 1;
    newEaseFactor = 2.5;

    return {
      ...currentState,
      state: 'Review',
      interval: newInterval,
      easeFactor: newEaseFactor,
      repetition: 0,
      nextReviewDate: addDays(now, newInterval),
    };
  }

  // Estado de Review ou Easy/Hard anterior
  if (rating === 'again') {
    return {
      ...currentState,
      state: 'Review',
      repetition: currentState.repetition,
      interval: 0, // Deve ser estudado hoje
      nextReviewDate: now,
    };
  }

  // Easy, Good, Hard - calcular novo intervalo
  if (rating === 'easy') {
    newEaseFactor = Math.max(1.3, currentState.easeFactor + 0.15);
    newInterval = Math.max(1, Math.round(currentState.interval * 2.5));
  } else if (rating === 'hard') {
    newEaseFactor = Math.max(1.3, currentState.easeFactor - 0.15);
    newInterval = Math.max(1, Math.round(currentState.interval * 1.2));
  } else { // Good
    newEaseFactor = Math.max(1.3, currentState.easeFactor + 0.1);
    newInterval = Math.max(1, Math.round(currentState.interval * 1.9));
  }

  return {
    ...currentState,
    state: 'Review',
    interval: newInterval,
    easeFactor: newEaseFactor,
    repetition: 0,
    nextReviewDate: addDays(now, newInterval),
  };
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function isDue(card: Prisma.CardGetPayload<{ select: any }> | any): boolean {
  if (!card.nextReviewDate) return true;
  return card.nextReviewDate <= new Date();
}
