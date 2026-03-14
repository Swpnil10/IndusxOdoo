import { Request, Response, NextFunction, Router } from 'express';
import { z } from 'zod';
import prisma from '../../config/database';
import { ok } from '../../shared/utils/response';
import { requireAuth } from '../../shared/middleware/auth.middleware';
import { requirePermission } from '../../shared/middleware/rbac.middleware';
import { createId } from '@paralleldrive/cuid2';

export async function getUsers(req: Request, res: Response, next: NextFunction) {
  try {
    const users = await prisma.user.findMany({ select: { id: true, email: true, fullName: true, role: true, isActive: true, createdAt: true } });
    res.json(ok(users));
  } catch(e) { next(e); }
}

export async function inviteUser(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, fullName, role } = z.object({ email: z.string().email(), fullName: z.string(), role: z.enum(['admin', 'manager', 'staff']) }).parse(req.body);
    const user = await prisma.user.create({ data: { id: createId(), email, fullName, role, passwordHash: 'PENDING_INVITE' } });
    res.json(ok({ user, message: 'Invited' }));
  } catch(e) { next(e); }
}

export async function updateUser(req: Request, res: Response, next: NextFunction) {
  try {
    const data = z.object({ fullName: z.string(), role: z.enum(['admin', 'manager', 'staff']) }).partial().parse(req.body);
    const user = await prisma.user.update({ where: { id: req.params.id as string }, data });
    res.json(ok(user));
  } catch(e) { next(e); }
}

export async function deleteUser(req: Request, res: Response, next: NextFunction) {
  try {
    await prisma.user.update({ where: { id: req.params.id as string }, data: { isActive: false } });
    res.json(ok({ success: true }));
  } catch(e) { next(e); }
}

const router = Router();
router.use(requireAuth, requirePermission('manage:users'));

router.get('/', getUsers);
router.post('/invite', inviteUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

export default router;
