import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import prisma from '../../config/database';
import { cacheDel, cacheGet, cacheSet } from '../../config/redis';

interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    name: string;
  };
}

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, name } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(400).json({ error: 'Email já cadastrado' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
      },
    });

    const jwtSecret = process.env.JWT_SECRET || 'default-secret';
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email },
      jwtSecret,
      { expiresIn: '7d' } as SignOptions
    );

    const refreshToken = jwt.sign(
      { userId: user.id },
      jwtSecret,
      { expiresIn: '30d' } as SignOptions
    );

    await cacheSet(`refresh:${user.id}`, refreshToken, 30 * 24 * 60 * 60);

    res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      accessToken,
      refreshToken,
    });
  } catch (error: any) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Erro ao criar usuário' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(401).json({ error: 'Email ou senha incorretos' });
      return;
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      res.status(401).json({ error: 'Email ou senha incorretos' });
      return;
    }

    const jwtSecret = process.env.JWT_SECRET || 'default-secret';
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email },
      jwtSecret,
      { expiresIn: '7d' } as SignOptions
    );

    const refreshToken = jwt.sign(
      { userId: user.id },
      jwtSecret,
      { expiresIn: '30d' } as SignOptions
    );

    await cacheSet(`refresh:${user.id}`, refreshToken, 30 * 24 * 60 * 60);

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      accessToken,
      refreshToken,
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Erro ao fazer login' });
  }
};

export const logout = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (userId) {
      await cacheDel(`refresh:${userId}`);
    }

    res.json({ message: 'Logout realizado com sucesso' });
  } catch (error: any) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Erro ao fazer logout' });
  }
};

export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken: token } = req.body;

    if (!token) {
      res.status(400).json({ error: 'Refresh token não fornecido' });
      return;
    }

    const jwtSecret = process.env.JWT_SECRET || 'default-secret';
    const decoded = jwt.verify(token, jwtSecret) as { userId: number; email?: string };

    const cachedToken = await cacheGet(`refresh:${decoded.userId}`);
    if (cachedToken !== token) {
      res.status(401).json({ error: 'Refresh token inválido ou expirado' });
      return;
    }

    const accessToken = jwt.sign(
      { userId: decoded.userId, email: decoded.email },
      jwtSecret,
      { expiresIn: '7d' } as SignOptions
    );

    res.json({ accessToken });
  } catch (error: any) {
    console.error('Refresh token error:', error);
    res.status(401).json({ error: 'Refresh token inválido ou expirado' });
  }
};