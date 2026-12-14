import { Response } from 'express';
import { Project } from '../models/Project';
import { AuthRequest } from './authMiddleware';

const PRIVILEGED_ROLES = ['support', 'admin'];

// Foydalanuvchi loyihaga kira oladimi: egasi, support/admin yoki egasiz (eski) loyiha.
export const canAccessProject = (
  ownerId: { toString(): string } | null | undefined,
  req: Pick<AuthRequest, 'userId' | 'userRole'>
): boolean =>
  (!!req.userRole && PRIVILEGED_ROLES.includes(req.userRole)) ||
  !ownerId ||
  ownerId.toString() === req.userId;

// Loyiha mavjud bo'lsa va foydalanuvchiga tegishli bo'lmasa 403 yuboradi va false qaytaradi.
export const ensureProjectAccess = async (
  req: AuthRequest,
  res: Response,
  projectId: unknown
): Promise<boolean> => {
  let project: { userId?: { toString(): string } | null } | null = null;
  try {
    project = await Project.findById(projectId as string);
  } catch {
    project = null;
  }
  if (project && !canAccessProject(project.userId, req)) {
    res.status(403).json({ success: false, message: 'Ushbu loyihaga kirish huquqiga ega emassiz' });
    return false;
  }
  return true;
};
