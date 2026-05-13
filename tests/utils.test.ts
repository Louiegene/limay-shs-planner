import { describe, it, expect } from 'vitest';
import { formatDate } from '../src/lib/utils';

describe('utils', () => {
  it('formats date correctly', () => {
    const date = new Date('2026-05-13T00:00:00Z');
    expect(formatDate(date)).toBe('May 13, 2026');
  });
});
