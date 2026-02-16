import { OpenAI } from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Llama al modelo GPT-4o de OpenAI con un prompt y contexto opcional.
 * @param {string} prompt - Pregunta del usuario.
 * @param {string} context - Contexto relevante recuperado de la base de datos.
 * @returns {Promise<string>} - Respuesta generada por el modelo.
 */
export async function askGpt4o(prompt: string, systemPrompt: string): Promise<string> {

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt || 'Responde de manera clara y educativa.' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.2,
    max_tokens: 800,
  });

  return completion.choices[0]?.message?.content?.trim() || '';
}