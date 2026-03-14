import { z } from 'zod';
import dotenv from 'dotenv';
dotenv.config();

const envSchema = z.object({
  DATABASE_URL:        z.string().startsWith('file:'),
  DB_PATH:             z.string(),
  PORT:                z.coerce.number().default(3001),
  NODE_ENV:            z.enum(['development', 'production', 'test']).default('development'),
  CLIENT_URL:          z.string().url(),
  JWT_SECRET:          z.string().min(32),
  JWT_REFRESH_SECRET:  z.string().min(32),
  JWT_ACCESS_EXPIRY:   z.string().default('15m'),
  JWT_REFRESH_EXPIRY:  z.string().default('7d'),
  SMTP_HOST:           z.string().optional(),
  SMTP_PORT:           z.coerce.number().optional(),
  SMTP_USER:           z.string().optional(),
  SMTP_PASS:           z.string().optional(),
  SMTP_FROM:           z.string().optional(),
  ENABLE_EMAIL:        z.string().default('false'),
  UPLOADS_DIR:         z.string().default('./data/uploads'),
  BACKUPS_DIR:         z.string().default('./backups'),
});

export const env = envSchema.parse(process.env);
