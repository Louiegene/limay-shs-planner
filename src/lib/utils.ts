export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(date);
}

/**
 * Safely parses a JSON string from AI responses or untrusted inputs.
 * Strips markdown code blocks (```json ... ```) and extracts content
 * bounded by curly braces {} or square brackets [].
 */
export function safeParseJson<T = any>(input: string): T {
  if (!input || typeof input !== 'string') {
    throw new Error('Input to safeParseJson must be a non-empty string.');
  }

  // 1. Remove markdown fences (e.g. ```json, ```, ```javascript)
  let cleaned = input.replace(/```[a-zA-Z]*\n?/g, '').replace(/```/g, '').trim();

  // 2. Locate first '{' or '[' and last '}' or ']'
  const firstBrace = cleaned.indexOf('{');
  const firstBracket = cleaned.indexOf('[');
  let startIdx = -1;

  if (firstBrace !== -1 && firstBracket !== -1) {
    startIdx = Math.min(firstBrace, firstBracket);
  } else if (firstBrace !== -1) {
    startIdx = firstBrace;
  } else if (firstBracket !== -1) {
    startIdx = firstBracket;
  }

  if (startIdx !== -1) {
    const isObject = cleaned[startIdx] === '{';
    const endChar = isObject ? '}' : ']';
    const lastIdx = cleaned.lastIndexOf(endChar);

    if (lastIdx > startIdx) {
      cleaned = cleaned.slice(startIdx, lastIdx + 1);
    }
  }

  // 3. Attempt JSON parse
  try {
    return JSON.parse(cleaned);
  } catch (firstErr) {
    // Attempt second pass: sanitize unescaped control characters (e.g., raw line breaks inside string values)
    try {
      const sanitized = cleaned.replace(/[\u0000-\u001F\u007F-\u009F]/g, (match) => {
        if (match === '\n') return '\\n';
        if (match === '\r') return '\\r';
        if (match === '\t') return '\\t';
        return '';
      });
      return JSON.parse(sanitized);
    } catch (secondErr) {
      throw new Error(`Failed to parse JSON: ${(firstErr as Error).message}`);
    }
  }
}

