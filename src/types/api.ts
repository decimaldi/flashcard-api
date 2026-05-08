import { CardState } from './card';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  details?: any;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface StudySession {
  cards: CardSummary[];
  total: number;
}

export interface CardSummary {
  id: number;
  word: string;
  translation: string;
  front: string;
  back: string;
  state: CardState;
  nextReviewDate?: Date;
  deckId: number;
  deckName: string;
}
