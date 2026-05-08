import { CardSummary } from './api';

export type DeckPrivacy = 'private' | 'public';

export interface Deck {
  id: number;
  userId: number;
  name: string;
  description?: string;
  tags: string[];
  coverImageUrl?: string;
  parentId?: number;
  subDecks?: Deck[];
  cards?: CardSummary[];
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateDeckInput {
  name: string;
  description?: string;
  tags?: string[];
  coverImageUrl?: string;
  parentId?: number;
  isPublic?: boolean;
}

export interface UpdateDeckInput {
  name?: string;
  description?: string;
  tags?: string[];
  coverImageUrl?: string;
  parentId?: number;
  isPublic?: boolean;
}

export interface DeckSummary {
  id: number;
  name: string;
  description?: string;
  tags: string[];
  coverImageUrl?: string;
  cardsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface DeckStatistics {
  totalCards: number;
  newCards: number;
  learningCards: number;
  reviewCards: number;
  dueCards: number;
}
