import { Request, Response, NextFunction } from 'express';
import { authSchemas } from '../modules/auth/validators';
import { deckSchemas } from '../modules/decks/validators';
import { cardSchemas } from '../modules/cards/validators';

type SchemaName = 'auth.register' | 'auth.login' | 'auth.refreshToken' | 'deck.create' | 'deck.update' | 'card.create' | 'card.update';

const schemas: Record<string, any> = {
  'auth.register': authSchemas.register,
  'auth.login': authSchemas.login,
  'auth.refreshToken': authSchemas.refreshToken,
  'deck.create': deckSchemas.create,
  'deck.update': deckSchemas.update,
  'card.create': cardSchemas.create,
  'card.update': cardSchemas.update,
};

export function validate(schemaName: SchemaName) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const schema = schemas[schemaName];

      if (!schema) {
        res.status(500).json({ error: 'Schema not found' });
        return;
      }

      const result = schema.safeParse(req.body);

      if (!result.success) {
        const errorMessages = result.error.errors.map((err: any) => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        res.status(400).json({
          error: 'Validation error',
          details: errorMessages,
        });
        return;
      }

      req.body = result.data;
      next();
    } catch (error) {
      res.status(500).json({ error: 'Validation error' });
    }
  };
}
