import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://user:password@localhost:5432/flashcards',
    },
  },
});

describe('Database Integration Tests', () => {
  let testUserId: number;
  let testDeckId: number;
  let testCardId: number;

  beforeAll(async () => {
    await prisma.user.deleteMany({
      where: { email: { startsWith: 'test-' } },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('User Operations', () => {
    it('should create a new user', async () => {
      const user = await prisma.user.create({
        data: {
          email: 'test-user-db@test.com',
          passwordHash: 'hashedpassword',
          name: 'Test User',
        },
      });

      expect(user.id).toBeDefined();
      expect(user.email).toBe('test-user-db@test.com');
      testUserId = user.id;
    });

    it('should find user by email', async () => {
      const user = await prisma.user.findUnique({
        where: { email: 'test-user-db@test.com' },
      });

      expect(user).toBeDefined();
      expect(user?.name).toBe('Test User');
    });

    it('should update user', async () => {
      const updated = await prisma.user.update({
        where: { id: testUserId },
        data: { name: 'Updated Name' },
      });

      expect(updated.name).toBe('Updated Name');
    });
  });

  describe('Deck Operations', () => {
    it('should create a deck for user', async () => {
      const deck = await prisma.deck.create({
        data: {
          name: 'Test Deck',
          description: 'Test Description',
          userId: testUserId,
        },
      });

      expect(deck.id).toBeDefined();
      expect(deck.name).toBe('Test Deck');
      testDeckId = deck.id;
    });

    it('should find decks by user', async () => {
      const decks = await prisma.deck.findMany({
        where: { userId: testUserId },
      });

      expect(decks.length).toBeGreaterThan(0);
      expect(decks[0].name).toBe('Test Deck');
    });

    it('should update deck', async () => {
      const updated = await prisma.deck.update({
        where: { id: testDeckId },
        data: { name: 'Updated Deck' },
      });

      expect(updated.name).toBe('Updated Deck');
    });
  });

  describe('Card Operations', () => {
    it('should create a card', async () => {
      const card = await prisma.card.create({
        data: {
          front: 'Hello',
          back: 'Olá',
          word: 'Hello',
          translation: 'Olá',
          userId: testUserId,
          deckId: testDeckId,
          state: 'New',
        },
      });

      expect(card.id).toBeDefined();
      expect(card.front).toBe('Hello');
      testCardId = card.id;
    });

    it('should find cards by deck', async () => {
      const cards = await prisma.card.findMany({
        where: { deckId: testDeckId },
      });

      expect(cards.length).toBeGreaterThan(0);
      expect(cards[0].front).toBe('Hello');
    });

    it('should update card', async () => {
      const updated = await prisma.card.update({
        where: { id: testCardId },
        data: { front: 'Hello Updated' },
      });

      expect(updated.front).toBe('Hello Updated');
    });
  });

  describe('Review Operations', () => {
    it('should create a review', async () => {
      const card = await prisma.card.create({
        data: {
          front: 'Test Card',
          back: 'Teste Card',
          word: 'Test Card',
          translation: 'Teste Card',
          examples: '[]',
          tags: '[]',
          difficulty: 'medium',
          userId: testUserId,
          deckId: testDeckId,
          state: 'New',
        },
      });

      const review = await prisma.review.create({
        data: {
          userId: testUserId,
          cardId: card.id,
          rating: 'good',
          intervalAfter: 1,
          easeFactorAfter: 2.5,
        },
      });

      expect(review.id).toBeDefined();
      expect(review.rating).toBe('good');

      await prisma.card.delete({ where: { id: card.id } });
    });
  });

  describe('Cleanup', () => {
    it('should delete card', async () => {
      await prisma.card.delete({
        where: { id: testCardId },
      });

      const card = await prisma.card.findUnique({
        where: { id: testCardId },
      });

      expect(card).toBeNull();
    });

    it('should delete deck', async () => {
      await prisma.deck.delete({
        where: { id: testDeckId },
      });

      const deck = await prisma.deck.findUnique({
        where: { id: testDeckId },
      });

      expect(deck).toBeNull();
    });

    it('should delete user', async () => {
      await prisma.user.delete({
        where: { id: testUserId },
      });

      const user = await prisma.user.findUnique({
        where: { id: testUserId },
      });

      expect(user).toBeNull();
    });
  });
});