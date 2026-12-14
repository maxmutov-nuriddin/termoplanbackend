import { describe, it, expect, beforeEach, vi } from 'vitest';
import jwt from 'jsonwebtoken';
import type { Response, NextFunction } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/authMiddleware';
import { getJwtSecret } from '../config/env';

const SECRET = 'test-secret-with-more-than-16-chars';

const makeRes = () => {
  const res = { status: vi.fn(), json: vi.fn() } as unknown as Response & {
    status: ReturnType<typeof vi.fn>;
    json: ReturnType<typeof vi.fn>;
  };
  res.status.mockReturnValue(res);
  return res;
};

describe('authMiddleware', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = SECRET;
  });

  it('Authorization sarlavhasi bo\'lmasa 401 qaytaradi', () => {
    const req = { headers: {} } as AuthRequest;
    const res = makeRes();
    const next = vi.fn() as unknown as NextFunction;
    authMiddleware(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('yaroqsiz token uchun 401 qaytaradi', () => {
    const req = { headers: { authorization: 'Bearer yaroqsiz.token.qiymati' } } as AuthRequest;
    const res = makeRes();
    const next = vi.fn() as unknown as NextFunction;
    authMiddleware(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('boshqa kalit bilan imzolangan tokenni rad etadi', () => {
    const token = jwt.sign({ userId: 'u1', role: 'admin' }, 'boshqa-kalit-boshqa-kalit-123');
    const req = { headers: { authorization: `Bearer ${token}` } } as AuthRequest;
    const res = makeRes();
    const next = vi.fn() as unknown as NextFunction;
    authMiddleware(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('to\'g\'ri token bilan userId va rolni so\'rovga yozadi', () => {
    const token = jwt.sign({ userId: 'u1', role: 'engineer' }, SECRET);
    const req = { headers: { authorization: `Bearer ${token}` } } as AuthRequest;
    const res = makeRes();
    const next = vi.fn() as unknown as NextFunction;
    authMiddleware(req, res, next);
    expect(next).toHaveBeenCalledOnce();
    expect(req.userId).toBe('u1');
    expect(req.userRole).toBe('engineer');
  });
});

describe('getJwtSecret', () => {
  it('kalit yo\'q bo\'lsa xato beradi', () => {
    delete process.env.JWT_SECRET;
    expect(() => getJwtSecret()).toThrow();
  });

  it('16 belgidan qisqa kalitni rad etadi', () => {
    process.env.JWT_SECRET = 'qisqa';
    expect(() => getJwtSecret()).toThrow();
  });

  it('yetarli uzunlikdagi kalitni qaytaradi', () => {
    process.env.JWT_SECRET = SECRET;
    expect(getJwtSecret()).toBe(SECRET);
  });
});
