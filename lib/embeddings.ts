import { supabase } from './supabase';
import { OpenAI } from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Genera un embedding vectorial para un texto usando OpenAI.
 * @param {string} text - Texto a vectorizar.
 * @returns {Promise<number[]>} - Vector embedding.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text,
  });
  return response.data[0].embedding;
}

/**
 * Busca los chunks más relevantes en la tabla 'embeddings' usando pgvector.
 * @param {number[]} queryEmbedding - Embedding de la pregunta.
 * @param {string} documentId - (Opcional) Limita la búsqueda a un documento.
 * @param {number} topK - Número de resultados a devolver.
 * @returns {Promise<string[]>} - Lista de textos relevantes.
 */
export async function semanticSearch(queryEmbedding: number[], documentId?: string, topK: number = 5): Promise<string[]> {
  let sql = `SELECT text_chunk FROM embeddings`;
  const params: any[] = [];
  if (documentId) {
    sql += ` WHERE document_id = ?`;
    params.push(documentId);
  }
  sql += ` ORDER BY embedding <#> $1 LIMIT ${topK}`;
  params.push(queryEmbedding);

  // Supabase RPC para ejecutar SQL raw (requiere permisos adecuados)
  const { data, error } = await supabase.rpc('semantic_search', {
    query_embedding: queryEmbedding,
    document_id: documentId || null,
    match_count: topK,
  });

  if (error) throw error;
  return data?.map((row: any) => row.text_chunk) || [];
}