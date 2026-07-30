import { describe, it, expect } from 'vitest';
import { formatDate, safeParseJson } from '../src/lib/utils';

describe('utils', () => {
  it('formats date correctly', () => {
    const date = new Date('2026-05-13T00:00:00Z');
    expect(formatDate(date)).toBe('May 13, 2026');
  });

  describe('safeParseJson', () => {
    it('parses valid raw JSON string', () => {
      const input = '{"subject": "Math", "score": 100}';
      expect(safeParseJson(input)).toEqual({ subject: 'Math', score: 100 });
    });

    it('parses JSON wrapped in markdown code blocks', () => {
      const input = '```json\n{"subject": "Science", "topics": ["Physics"]}\n```';
      expect(safeParseJson(input)).toEqual({ subject: 'Science', topics: ['Physics'] });
    });

    it('parses JSON with preamble and postscript commentary', () => {
      const input = 'Here is the output:\n```json\n{"title": "Lesson Plan"}\n```\nHope this helps!';
      expect(safeParseJson(input)).toEqual({ title: 'Lesson Plan' });
    });

    it('parses JSON arrays', () => {
      const input = '```\n[{"id": 1}, {"id": 2}]\n```';
      expect(safeParseJson(input)).toEqual([{ id: 1 }, { id: 2 }]);
    });

    it('throws descriptive error on invalid JSON', () => {
      expect(() => safeParseJson('not a json string')).toThrow();
    });
  });
});

