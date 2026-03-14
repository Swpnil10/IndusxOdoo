import { Request, Response, NextFunction } from 'express';
import { error } from '../utils/response';

type Permission =
  | 'manage:products'
  | 'validate:receipt'
  | 'validate:delivery'
  | 'create:transfer'
  | 'validate:transfer'
  | 'create:adjustment'
  | 'validate:adjustment'
  | 'manage:warehouses'
  | 'manage:users'
  | 'export:data';

const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  admin:   [
    'manage:products', 'validate:receipt', 'validate:delivery',
    'create:transfer', 'validate:transfer', 'create:adjustment',
    'validate:adjustment', 'manage:warehouses', 'manage:users', 'export:data'
  ],
  manager: [
    'manage:products','validate:receipt','validate:delivery',
    'create:transfer','validate:transfer','create:adjustment',
    'validate:adjustment','export:data'
  ],
  staff:   ['validate:receipt','create:transfer','validate:transfer'],
};

export function requirePermission(perm: Permission) {
  return (req: Request, res: Response, next: NextFunction) => {
    const userPerms = ROLE_PERMISSIONS[req.user.role] ?? [];
    if (!userPerms.includes(perm)) {
      res.status(403).json(error('Forbidden'));
      return;
    }
    next();
  };
}
