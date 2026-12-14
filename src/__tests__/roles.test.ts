import { describe, it, expect } from 'vitest';
import { resolveSelfRegisterRole } from '../config/roles';

describe('resolveSelfRegisterRole', () => {
  it('admin rolini so\'rov orqali berishga yo\'l qo\'ymaydi', () => {
    expect(resolveSelfRegisterRole('admin')).toBe('user');
  });

  it('support rolini so\'rov orqali berishga yo\'l qo\'ymaydi', () => {
    expect(resolveSelfRegisterRole('support')).toBe('user');
  });

  it.each(['user', 'engineer', 'installer', 'client'])('%s rolini qabul qiladi', (role) => {
    expect(resolveSelfRegisterRole(role)).toBe(role);
  });

  it('noma\'lum yoki string bo\'lmagan qiymatni user ga aylantiradi', () => {
    expect(resolveSelfRegisterRole(undefined)).toBe('user');
    expect(resolveSelfRegisterRole({ $ne: 'x' })).toBe('user');
    expect(resolveSelfRegisterRole('superuser')).toBe('user');
  });
});
