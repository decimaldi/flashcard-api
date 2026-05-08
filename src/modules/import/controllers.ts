import { Request, Response } from 'express';
import prisma from '../../config/database';
import { parse } from 'csv-parse';
import fs from 'fs';
import path from 'path';

interface ImportRequest extends Request {
  user?: {
    id: number;
    email: string;
    name: string;
  };
}

export const importCards = async (req: ImportRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'Nenhum arquivo enviado' });
      return;
    }

    const userId = req.user?.id;
    const deckId = parseInt(req.body.deckId as string);
    const buffer = req.file.buffer;

    // Parse CSV
    const cards: any[] = [];

    await new Promise((resolve, reject) => {
      parse(buffer, {
        columns: true,
        skip_empty_lines: true,
      }, (err, output) => {
        if (err) {
          reject(err);
          return;
        }

        output.forEach((row: any) => {
          cards.push({
            word: row.palavra || row.word,
            translation: row.traducao || row.translation,
            ipa: row.ipa,
            examples: row.exemplos
              ? row.exemplos.split(',').map((e: string) => e.trim())
              : [],
            notes: row.notas || row.notes,
            tags: row.tags
              ? row.tags.split(',').map((t: string) => t.trim())
              : [],
          });
        });

        resolve(output);
      });
    });

    // Check deck ownership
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

    // Create cards in bulk
    const createdCards = await prisma.card.createMany({
      data: cards.map((card) => ({
        userId,
        deckId,
        front: card.word,
        back: card.translation,
        word: card.word,
        translation: card.translation,
        ipa: card.ipa,
        examples: card.examples,
        notes: card.notes,
        tags: card.tags,
        state: 'New',
        nextReviewDate: new Date(),
        dueDate: new Date(),
      })),
    });

    res.json({
      imported: createdCards.count,
      total: cards.length,
      details: {
        success: cards.length,
        failed: 0,
      },
    });
  } catch (error: any) {
    console.error('Import cards error:', error);
    res.status(500).json({ error: 'Erro ao importar cards' });
  }
};
