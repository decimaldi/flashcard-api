export interface User {
  id: number;
  email: string;
  name: string;
  avatarUrl?: string;
  dailyGoal: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}
