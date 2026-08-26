import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || 'placeholder-key';
const genAI = new GoogleGenerativeAI(apiKey);

export const DEFAULT_PREFERRED_MODELS = [
  'gemini-2.5-pro',
  'gemini-2.5-flash',
  'gemini-flash-latest',
  'gemini-pro-latest',
  'gemini-3-flash-preview',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
  'gemini-1.5-pro',
  'gemini-1.5-flash'
] as const;

export const MODEL_OPTIONS = [
  {
    id: 'gemini-2.5-pro',
    name: 'Gemini 2.5 Pro',
    description: 'Most advanced deep-reasoning model for complex lesson plans, TOS grids & assessments',
    badge: 'Most Advanced (Recommended for Quality)',
    category: 'flagship'
  },
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    description: 'Latest generation flagship fast model with state-of-the-art speed and intelligence',
    badge: 'Flagship Speed',
    category: 'flagship'
  },
  {
    id: 'gemini-flash-latest',
    name: 'Gemini Flash (Auto-Latest)',
    description: 'Dynamic Google alias that always routes to the newest stable Flash model',
    badge: 'Auto Latest',
    category: 'fast'
  },
  {
    id: 'gemini-pro-latest',
    name: 'Gemini Pro (Auto-Latest)',
    description: 'Dynamic Google alias that always routes to the newest stable Pro model',
    badge: 'Auto Pro',
    category: 'flagship'
  },
  {
    id: 'gemini-3-flash-preview',
    name: 'Gemini 3 Flash (Preview)',
    description: 'Next-generation Gemini 3 architecture preview for high-speed drafting',
    badge: 'Next Gen Preview',
    category: 'preview'
  },
  {
    id: 'gemini-2.5-flash-lite',
    name: 'Gemini 2.5 Flash-Lite',
    description: 'Ultra-fast, lightweight 2.5 model optimized for quick drafting and low latency',
    badge: 'Fast & Light',
    category: 'fast'
  },
  {
    id: 'gemini-2.0-flash',
    name: 'Gemini 2.0 Flash',
    description: 'Stable 2.0 generation multimodal workhorse model',
    badge: 'Stable 2.0',
    category: 'fast'
  },
  {
    id: 'gemini-2.0-flash-lite',
    name: 'Gemini 2.0 Flash-Lite',
    description: 'Lightweight 2.0 model for quick generation',
    badge: '2.0 Light',
    category: 'fast'
  },
  {
    id: 'gemini-1.5-pro',
    name: 'Gemini 1.5 Pro',
    description: 'Large context window model with deep comprehension fallback',
    badge: 'Legacy Pro',
    category: 'legacy'
  },
  {
    id: 'gemini-1.5-flash',
    name: 'Gemini 1.5 Flash',
    description: 'Reliable, widely-available legacy fallback model',
    badge: 'Legacy Fallback',
    category: 'legacy'
  }
];

/**
 * Returns a deduplicated, prioritized array of Gemini model names for fallback generation.
 * If a preferred model is provided, it is placed at index 0, followed by the prioritized hierarchy.
 */
export function getModelFallbackList(preferredModel?: string): string[] {
  const candidateList = [
    preferredModel,
    'gemini-2.5-pro',
    'gemini-2.5-flash',
    'gemini-flash-latest',
    'gemini-pro-latest',
    'gemini-3-flash-preview',
    'gemini-2.5-flash-lite',
    'gemini-2.0-flash',
    'gemini-2.0-flash-lite',
    'gemini-1.5-pro',
    'gemini-1.5-flash'
  ].filter(Boolean) as string[];

  const normalized = candidateList.map((m) => {
    let clean = m.replace(/^models\//, '');
    if (clean === 'gemini-3-flash') clean = 'gemini-3-flash-preview';
    return clean;
  });

  return Array.from(new Set(normalized));
}

/**
 * Queries Google Generative Language API using the user's API Key and detects the highest-priority
 * available model supported on that key.
 */
export async function detectBestGeminiModel(apiKey: string): Promise<string> {
  if (!apiKey || apiKey === 'placeholder-key') return 'gemini-2.5-flash';

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    if (response.ok) {
      const data = await response.json();
      if (data && Array.isArray(data.models)) {
        const availableNames = data.models.map((m: any) => m.name.replace(/^models\//, ''));
        
        for (const pref of DEFAULT_PREFERRED_MODELS) {
          if (availableNames.includes(pref)) {
            return pref;
          }
        }
      }
    }
  } catch (err) {
    console.warn('Auto-detecting Gemini model failed, falling back to default:', err);
  }

  return 'gemini-2.5-flash';
}

export const getGeminiModel = (modelName: string = 'gemini-2.5-flash') => {
  return genAI.getGenerativeModel({ model: modelName });
};
