import path from 'path';
import fs from 'fs';
import prisma from '../config/database';
import { env } from '../config/env';

export async function runBackup(): Promise<void> {
  const date = new Date().toISOString().split('T')[0];
  const dest = path.join(env.BACKUPS_DIR, `coreinventory_${date}.db`);

  if (!fs.existsSync(env.BACKUPS_DIR)) fs.mkdirSync(env.BACKUPS_DIR, {recursive: true});

  // VACUUM INTO: atomic, clean snapshot — doesn't interrupt active connections
  await prisma.$executeRawUnsafe(`VACUUM INTO '${dest}'`);

  // Prune to 30 most recent backups
  const files = fs.readdirSync(env.BACKUPS_DIR)
    .filter(f => f.endsWith('.db'))
    .sort()
    .reverse();
  files.slice(30).forEach(f => fs.unlinkSync(path.join(env.BACKUPS_DIR, f)));

  console.log(`[Backup] Created: ${dest}`);
}
