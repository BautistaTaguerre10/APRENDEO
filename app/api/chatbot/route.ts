import { NextRequest, NextResponse } from 'next/server';
import { fetchChatbotResponse } from '@/lib/chatbot';

/**
 * API Route: /api/chatbot
 * Multi-agente inteligente con capacidades de búsqueda web y análisis de contexto.
 */
export async function POST(req: NextRequest) {
  try {
    // 1. Parsear y validar el input
    const body = await req.json();
    const mensaje = body?.mensaje?.trim();
    const documentId = body?.documentId;
    const documentContent = body?.documentContent;
    const forceAnalysis = body?.forceAnalysis || false;
    
    if (!mensaje) {
      return NextResponse.json({ error: 'El campo "mensaje" es obligatorio.' }, { status: 400 });
    }

    // 2. Llamar al multi-agente con contexto completo
    const respuesta = await fetchChatbotResponse(mensaje, documentId, documentContent, forceAnalysis);

    // 3. Devolver la respuesta en formato JSON
    return NextResponse.json({ respuesta });
  } catch (error: any) {
    // 4. Manejo de errores
    console.error('Error en /api/chatbot:', error);
    return NextResponse.json({ error: 'Error interno del servidor.' }, { status: 500 });
  }
}