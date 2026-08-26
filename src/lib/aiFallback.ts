import { GoogleGenerativeAI } from '@google/generative-ai';
import { getModelFallbackList } from './gemini';

interface ApiKeys {
  geminiApiKey: string;
  groqApiKey?: string;
}

/**
 * Direct call to Google Gemini API using SDK.
 */
async function generateGemini(modelName: string, prompt: string, apiKey: string): Promise<string> {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: modelName });
  const result = await model.generateContent(prompt);
  const text = result.response.text();
  if (!text) {
    throw new Error('Gemini returned an empty text response.');
  }
  return text;
}

/**
 * Direct fetch call to Groq API (OpenAI-compatible).
 */
async function generateGroq(modelName: string, prompt: string, apiKey: string): Promise<string> {
  // Strip groq/ prefix if present to get the actual model ID (e.g. llama-3.3-70b)
  const actualModel = modelName.replace(/^groq\//, '');
  
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: actualModel,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API error (${response.status}): ${errorText}`);
  }

  const json = await response.json();
  const content = json?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('Groq returned an empty choices response.');
  }
  return content;
}

/**
 * Sequentially attempts generation across a fallback list of models.
 * Returns the exact text response from the first model that succeeds.
 * 
 * @param models Fallback models array: e.g. ["gemini-2.5-pro", "gemini-2.5-flash", "gemini-1.5-flash", "groq/llama-3.3-70b"]
 * @param prompt The prompt to execute
 * @param keys API keys required for the models
 */
export async function generateWithFallback(
  models: string[],
  prompt: string,
  keys: ApiKeys
): Promise<string> {
  const modelsToTry = models && models.length > 0 ? models : getModelFallbackList();
  const errors: Array<{ model: string; error: string }> = [];

  for (const model of modelsToTry) {
    try {
      console.log(`Attempting generation with model: ${model}...`);
      
      if (model.startsWith('gemini')) {
        if (!keys.geminiApiKey) {
          throw new Error('Gemini API key is missing.');
        }
        return await generateGemini(model, prompt, keys.geminiApiKey);
      } 
      
      if (model.startsWith('groq')) {
        if (!keys.groqApiKey) {
          throw new Error('Groq API key is missing.');
        }
        return await generateGroq(model, prompt, keys.groqApiKey);
      }

      throw new Error(`Unsupported model provider for name: ${model}`);
    } catch (err: any) {
      const errMsg = err?.message || String(err);
      console.warn(`Model ${model} failed: ${errMsg}`);
      errors.push({ model, error: errMsg });
    }
  }

  // If all models failed, throw a combined exception
  const details = errors.map(e => `[${e.model}]: ${e.error}`).join(' | ');
  throw new Error(`All models in fallback loop failed. Details: ${details}`);
}
