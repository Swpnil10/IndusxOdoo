import fs from 'fs';
import path from 'path';

const modules = ['products', 'operations', 'moves', 'warehouses', 'dashboard', 'users'];
const root = path.join(__dirname, '..', 'src', 'modules');

for (const mod of modules) {
  const modPath = path.join(root, mod);
  if (!fs.existsSync(modPath)) {
    fs.mkdirSync(modPath, { recursive: true });
  }

  // Create routes
  fs.writeFileSync(path.join(modPath, `${mod}.routes.ts`), `import { Router } from 'express';\nconst router = Router();\nexport default router;\n`);
  
  // Create controller
  fs.writeFileSync(path.join(modPath, `${mod}.controller.ts`), `import { Request, Response, NextFunction } from 'express';\n`);

  // Create service
  fs.writeFileSync(path.join(modPath, `${mod}.service.ts`), `import prisma from '../../config/database';\n`);
}

// Ensure jobs directory
const jobsPath = path.join(__dirname, '..', 'src', 'jobs');
if (!fs.existsSync(jobsPath)) {
  fs.mkdirSync(jobsPath, { recursive: true });
}
const jobs = ['scheduler.ts', 'lowStockChecker.ts', 'anomalyDetector.ts', 'tokenCleanup.ts', 'backupJob.ts'];
for (const job of jobs) {
  fs.writeFileSync(path.join(jobsPath, job), `export async function run() {}\n`);
}
