import { describe, it, expect } from 'vitest';
import { parseAllowedOrigins } from '../app';

describe('parseAllowedOrigins', () => {
  it('splits a comma-separated list, trims and strips trailing slashes', () => {
    expect(parseAllowedOrigins(' https://a.uz/ , http://localhost:3000 ')).toEqual(['https://a.uz', 'http://localhost:3000']);
  });
  it('never allows the wildcard and returns [] when unset', () => {
    expect(parseAllowedOrigins('*')).toEqual([]);
    expect(parseAllowedOrigins(undefined)).toEqual([]);
  });
});

import { getJwtSecret } from '../config/env';
describe('getJwtSecret', () => {
  it('throws when JWT_SECRET is missing or too short, returns it otherwise', () => {
    const old = process.env.JWT_SECRET;
    delete process.env.JWT_SECRET;
    expect(() => getJwtSecret()).toThrow();
    process.env.JWT_SECRET = 'short';
    expect(() => getJwtSecret()).toThrow();
    process.env.JWT_SECRET = 'a-long-enough-secret-value';
    expect(getJwtSecret()).toBe('a-long-enough-secret-value');
    process.env.JWT_SECRET = old;
  });
});
