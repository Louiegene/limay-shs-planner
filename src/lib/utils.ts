import { z } from 'zod';

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

/**
 * Escapes raw control characters (line breaks, carriage returns, tabs)
 * specifically inside string literals while leaving outside whitespace intact.
 */
export function sanitizeControlCharacters(input: string): string {
  let result = '';
  let inString = false;
  let escaped = false;

  for (let i = 0; i < input.length; i++) {
    const char = input[i];

    if (escaped) {
      result += char;
      escaped = false;
      continue;
    }

    if (char === '\\') {
      result += char;
      if (inString) escaped = true;
      continue;
    }

    if (char === '"') {
      inString = !inString;
      result += char;
      continue;
    }

    if (inString) {
      if (char === '\n') {
        result += '\\n';
      } else if (char === '\r') {
        result += '\\r';
      } else if (char === '\t') {
        result += '\\t';
      } else {
        const code = char.charCodeAt(0);
        if (code < 32 || (code >= 127 && code <= 159)) {
          // Drop unprintable control characters
          result += '';
        } else {
          result += char;
        }
      }
    } else {
      result += char;
    }
  }

  return result;
}

/**
 * Iteratively strips trailing commas immediately preceding closing braces or brackets.
 */
export function removeTrailingCommas(input: string): string {
  let prev = '';
  let curr = input;
  while (prev !== curr) {
    prev = curr;
    curr = curr.replace(/,(\s*[}\]])/g, '$1');
  }
  return curr;
}

/**
 * Balances unclosed double quotes and nested brackets/braces
 * caused by token-limit truncations in AI responses.
 */
export function balanceDelimiters(input: string): string {
  let inString = false;
  let escaped = false;
  const stack: string[] = [];

  for (let i = 0; i < input.length; i++) {
    const char = input[i];

    if (escaped) {
      escaped = false;
      continue;
    }

    if (char === '\\') {
      if (inString) escaped = true;
      continue;
    }

    if (char === '"') {
      inString = !inString;
      continue;
    }

    if (inString) continue;

    if (char === '{' || char === '[') {
      stack.push(char);
    } else if (char === '}') {
      if (stack.length > 0 && stack[stack.length - 1] === '{') {
        stack.pop();
      }
    } else if (char === ']') {
      if (stack.length > 0 && stack[stack.length - 1] === '[') {
        stack.pop();
      }
    }
  }

  let result = input.trim();

  // Close unclosed string literal
  if (inString) {
    result += '"';
  }

  // Handle trailing colon (e.g. {"key": )
  result = result.replace(/:\s*$/, ': null');
  // Handle trailing comma (e.g. [1, 2, )
  result = result.replace(/,\s*$/, '');

  // Close unclosed brackets in reverse stack order
  while (stack.length > 0) {
    const top = stack.pop();
    result = result.replace(/,\s*$/, '');
    if (top === '{') {
      result += '}';
    } else if (top === '[') {
      result += ']';
    }
  }

  return result;
}

/**
 * Safely parses a JSON string from AI responses or untrusted inputs.
 * Features 4-pass auto-healing:
 * - Pass 1: Markdown code fences stripping and boundary slicing
 * - Pass 2: Control character escaping inside string literals
 * - Pass 3: Trailing comma removal before closing brackets/braces
 * - Pass 4: Stack-based unclosed quote and bracket balancer for truncated outputs
 *
 * Optionally validates against a Zod schema with automatic .default() application.
 */
export function safeParseJson<T = any>(input: string, schema?: z.ZodType<T>): T {
  if (!input || typeof input !== 'string') {
    throw new Error('Input to safeParseJson must be a non-empty string.');
  }

  // 1. Strip markdown code fences
  let cleaned = input.replace(/```[a-zA-Z]*\n?/g, '').replace(/```/g, '').trim();

  // 2. Identify start of outer JSON structure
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

  let bounded = cleaned;
  if (startIdx !== -1) {
    const isObject = cleaned[startIdx] === '{';
    const endChar = isObject ? '}' : ']';
    const lastIdx = cleaned.lastIndexOf(endChar);

    if (lastIdx > startIdx) {
      bounded = cleaned.slice(startIdx, lastIdx + 1);
    } else {
      bounded = cleaned.slice(startIdx);
    }
  }

  const rawSliceFromStart = startIdx !== -1 ? cleaned.slice(startIdx) : cleaned;

  // Multi-pass candidate attempts
  const attempts: Array<() => any> = [
    // Pass 1: standard parse of bounded slice
    () => JSON.parse(bounded),
    // Pass 2: control character sanitation on bounded
    () => JSON.parse(sanitizeControlCharacters(bounded)),
    // Pass 3: trailing comma removal + control character sanitation on bounded
    () => JSON.parse(removeTrailingCommas(sanitizeControlCharacters(bounded))),
    // Pass 4a: stack-based delimiter balancer on bounded
    () => JSON.parse(balanceDelimiters(removeTrailingCommas(sanitizeControlCharacters(bounded)))),
    // Pass 4b: stack-based delimiter balancer on raw slice from startIdx
    () => JSON.parse(balanceDelimiters(removeTrailingCommas(sanitizeControlCharacters(rawSliceFromStart)))),
  ];

  let parsed: any;
  let lastError: Error | null = null;

  for (const attempt of attempts) {
    try {
      parsed = attempt();
      break;
    } catch (err: any) {
      lastError = err;
    }
  }

  if (parsed === undefined) {
    throw new Error(`Failed to parse JSON: ${lastError?.message || 'Invalid JSON format'}`);
  }

  if (schema) {
    return schema.parse(parsed);
  }

  return parsed as T;
}
