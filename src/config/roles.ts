export type UserRole = 'user' | 'support' | 'engineer' | 'installer' | 'client' | 'admin';

// Ochiq ro'yxatdan o'tishda tanlash mumkin bo'lgan rollar.
// 'support' va 'admin' hech qachon so'rov orqali berilmaydi.
const SELF_REGISTER_ROLES: readonly UserRole[] = ['user', 'engineer', 'installer', 'client'];

export const resolveSelfRegisterRole = (requested: unknown): UserRole =>
  typeof requested === 'string' && (SELF_REGISTER_ROLES as readonly string[]).includes(requested)
    ? (requested as UserRole)
    : 'user';
