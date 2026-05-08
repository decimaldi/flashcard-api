import { calculateSM2, addDays, isDue } from '../../src/utils/srs-calculator';
import { Card } from '../../src/types/card';

describe('SM-2 Calculator', () => {
  describe('Card in New state', () => {
    it('should transition to Learning state on first answer', () => {
      const card = {
        id: 1,
        state: 'New' as const,
        interval: 0,
        easeFactor: 2.5,
        repetition: 0,
        nextReviewDate: null,
      };

      const result = calculateSM2(card, 'good');

      expect(result.state).toBe('Learning');
      expect(result.repetition).toBe(1);
      expect(result.easeFactor).toBe(2.5);
      expect(result.nextReviewDate).toBeDefined();
    });

    it('should set repetition to 1 for easy rating', () => {
      const card = {
        id: 1,
        state: 'New' as const,
        interval: 0,
        easeFactor: 2.5,
        repetition: 0,
        nextReviewDate: null,
      };

      const result = calculateSM2(card, 'easy');

      expect(result.repetition).toBe(1);
    });
  });

  describe('Card in Learning state', () => {
    it('should increase repetition when answered Good', () => {
      const card = {
        id: 1,
        state: 'Learning' as const,
        interval: 0,
        easeFactor: 2.5,
        repetition: 3,
        nextReviewDate: new Date(),
      };

      const result = calculateSM2(card, 'good');

      expect(result.repetition).toBe(4);
      expect(result.interval).toBeGreaterThan(0);
    });

    it('should keep Learning state when answered Again', () => {
      const card = {
        id: 1,
        state: 'Learning' as const,
        interval: 0,
        easeFactor: 2.5,
        repetition: 2,
        nextReviewDate: new Date(),
      };

      const result = calculateSM2(card, 'again');

      expect(result.state).toBe('Learning');
      expect(result.repetition).toBe(2);
      expect(result.nextReviewDate).toEqual(card.nextReviewDate);
    });

    it('should set interval to 0.25 for first repetition', () => {
      const card = {
        id: 1,
        state: 'Learning' as const,
        interval: 0,
        easeFactor: 2.5,
        repetition: 1,
        nextReviewDate: new Date(),
      };

      const result = calculateSM2(card, 'good');

      expect(result.interval).toBe(0.25);
    });

    it('should increase interval for each repetition', () => {
      const card = {
        id: 1,
        state: 'Learning' as const,
        interval: 0,
        easeFactor: 2.5,
        repetition: 2,
        nextReviewDate: new Date(),
      };

      const result = calculateSM2(card, 'good');

      expect(result.interval).toBe(0.5); // 0.25 * 2
    });

    it('should transition to Review after 4 repetitions', () => {
      const card = {
        id: 1,
        state: 'Learning' as const,
        interval: 0,
        easeFactor: 2.5,
        repetition: 4,
        nextReviewDate: new Date(),
      };

      const result = calculateSM2(card, 'good');

      expect(result.state).toBe('Review');
      expect(result.repetition).toBe(0);
    });
  });

  describe('Card in Review state', () => {
    it('should calculate interval for Easy rating', () => {
      const card = {
        id: 1,
        state: 'Review' as const,
        interval: 6,
        easeFactor: 2.5,
        repetition: 0,
        nextReviewDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
      };

      const result = calculateSM2(card, 'easy');

      expect(result.interval).toBe(15); // 6 * 2.5
      expect(result.easeFactor).toBe(2.65);
    });

    it('should calculate interval for Good rating', () => {
      const card = {
        id: 1,
        state: 'Review' as const,
        interval: 6,
        easeFactor: 2.5,
        repetition: 0,
        nextReviewDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
      };

      const result = calculateSM2(card, 'good');

      expect(result.interval).toBe(11); // 6 * 1.9
      expect(result.easeFactor).toBe(2.6);
    });

    it('should calculate interval for Hard rating', () => {
      const card = {
        id: 1,
        state: 'Review' as const,
        interval: 6,
        easeFactor: 2.5,
        repetition: 0,
        nextReviewDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
      };

      const result = calculateSM2(card, 'hard');

      expect(result.interval).toBe(7); // 6 * 1.2
      expect(result.easeFactor).toBe(2.35);
    });

    it('should reset repetition after Review rating', () => {
      const card = {
        id: 1,
        state: 'Review' as const,
        interval: 6,
        easeFactor: 2.5,
        repetition: 2,
        nextReviewDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
      };

      const result = calculateSM2(card, 'good');

      expect(result.repetition).toBe(0);
    });
  });

  describe('addDays function', () => {
    it('should add days to a date', () => {
      const date = new Date('2026-05-06');
      const result = addDays(date, 7);

      expect(result.toISOString().split('T')[0]).toBe('2026-05-13');
    });

    it('should handle negative days', () => {
      const date = new Date('2026-05-13');
      const result = addDays(date, -7);

      expect(result.toISOString().split('T')[0]).toBe('2026-05-06');
    });
  });

  describe('isDue function', () => {
    it('should return true for card due today', () => {
      const card = {
        nextReviewDate: new Date(),
      };

      expect(isDue(card)).toBe(true);
    });

    it('should return true for card with null nextReviewDate', () => {
      const card = {
        nextReviewDate: null,
      };

      expect(isDue(card)).toBe(true);
    });

    it('should return false for card not due yet', () => {
      const card = {
        nextReviewDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      };

      expect(isDue(card)).toBe(false);
    });
  });
});
