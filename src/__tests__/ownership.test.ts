import { describe, it, expect } from 'vitest';
import { canAccessProject } from '../middleware/ownership';

describe('canAccessProject', () => {
  const owner = { toString: () => 'u1' };

  it('loyiha egasiga ruxsat beradi', () => {
    expect(canAccessProject(owner, { userId: 'u1', userRole: 'user' })).toBe(true);
  });

  it('boshqa foydalanuvchini rad etadi', () => {
    expect(canAccessProject(owner, { userId: 'u2', userRole: 'user' })).toBe(false);
    expect(canAccessProject(owner, { userId: 'u2', userRole: 'engineer' })).toBe(false);
  });

  it('support va admin rollariga ruxsat beradi', () => {
    expect(canAccessProject(owner, { userId: 'u2', userRole: 'support' })).toBe(true);
    expect(canAccessProject(owner, { userId: 'u2', userRole: 'admin' })).toBe(true);
  });

  it('egasi ko\'rsatilmagan (eski) loyihaga ruxsat beradi', () => {
    expect(canAccessProject(undefined, { userId: 'u2', userRole: 'user' })).toBe(true);
    expect(canAccessProject(null, { userId: 'u2', userRole: 'user' })).toBe(true);
  });

  it('rol yo\'q va foydalanuvchi mos kelmasa rad etadi', () => {
    expect(canAccessProject(owner, { userId: undefined, userRole: undefined })).toBe(false);
  });
});
