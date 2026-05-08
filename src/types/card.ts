export type CardState = 'New' | 'Learning' | 'Review' | 'Easy' | 'Hard';
export type CardDifficulty = 'easy' | 'medium' | 'hard';

export interface Card {
  id: number;
  userId: number;
  deckId: number;
  front: string;
  back: string;
  word: string;
  translation: string;
  ipa?: string;
  audioUrl?: string;
  imageUrl?: string;
  examples?: string[];
  notes?: string;
  state: CardState;
  interval: number;
  easeFactor: number;
  repetition: number;
  nextReviewDate?: Date;
  dueDate: Date;
  tags: string[];
  difficulty: CardDifficulty;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCardInput {
  deckId: number;
  front: string;
  back: string;
  word?: string;
  translation?: string;
  ipa?: string;
  audioUrl?: string;
  imageUrl?: string;
  examples?: string[];
  notes?: string;
  tags?: string[];
  difficulty?: CardDifficulty;
}

export interface UpdateCardInput {
  front?: string;
  back?: string;
  word?: string;
  translation?: string;
  ipa?: string;
  audioUrl?: string;
  imageUrl?: string;
  examples?: string[];
  notes?: string;
  tags?: string[];
  difficulty?: CardDifficulty;
}

export interface Review {
  id: number;
  userId: number;
  cardId: number;
  rating: string;
  intervalAfter: number;
  easeFactorAfter: number;
  reviewedAt: Date;
}
