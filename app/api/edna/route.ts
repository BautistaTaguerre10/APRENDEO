import { NextRequest, NextResponse } from 'next/server';
import { askGpt4o } from '@/lib/openai';
import { generateEmbedding, semanticSearch } from '@/lib/embeddings';
import { supabase } from '@/lib/supabase';
import { authenticateUser } from '@/lib/api/auth';

/**
 * API Route: /api/edna
 * Agente local "Edna" para responder preguntas usando contexto semántico y GPT-4o.
 */
export async function POST(req: NextRequest) {
  try {
    // 1. Autenticación del usuario (opcional, según tu lógica)
    const auth = await authenticateUser(req);
    if (!auth.success) {
      return NextResponse.json({ error: auth.error }, { status: auth.status || 401 });
    }
    const user = auth.user;

    // 2. Parsear body
    const body = await req.json();
    const { question, documentId, saveAsHint } = body;
    if (!question) {
      return NextResponse.json({ error: 'Falta la pregunta.' }, { status: 400 });
    }

    // 3. Generar embedding de la pregunta
    const queryEmbedding = await generateEmbedding(question);

    // 4. Buscar contexto relevante en Supabase (embeddings + pgvector)
    const contextChunks = await semanticSearch(queryEmbedding, documentId);
    const context = contextChunks.join('\n---\n');

    // 5. Llamar a GPT-4o con el contexto
    const answer = await askGpt4o(question, context);

    // 6. (Opcional) Guardar la respuesta como pista
    let savedHint = null;
    if (saveAsHint && documentId) {
      const { data, error } = await supabase.from('resources').insert([
        {
          document_id: documentId,
          type: 'ia_response',
          title: question,
          content_or_url: answer,
        },
      ]).select().single();
      if (error) {
        // No es crítico, solo loguea
        console.error('Error guardando pista:', error);
      } else {
        savedHint = data;
      }
    }

    // 7. Devolver respuesta al frontend
    return NextResponse.json({ answer, context, savedHint });
  } catch (error: any) {
    console.error('Error en /api/edna:', error);
    return NextResponse.json({ error: 'Error interno del servidor.' }, { status: 500 });
  }
}