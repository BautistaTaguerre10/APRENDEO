import { NextRequest, NextResponse } from 'next/server';
import { askGpt4o } from '@/lib/openai';

/**
 * API Route: /api/web-agent
 * Agente de búsqueda web educativo usando solo GPT-4o.
 */
export async function POST(req: NextRequest) {
  try {
    // 1. Parsear y validar el input
    const body = await req.json();
    const mensaje = body?.mensaje?.trim();
    if (!mensaje) {
      return NextResponse.json({ error: 'El campo "mensaje" es obligatorio.' }, { status: 400 });
    }

    // 2. Prompt instructivo para GPT-4o
    const systemPrompt =
      'Actuá como un buscador de información académica. Respondé a esta pregunta con claridad, estilo educativo, y referencias si las conocés. Sé conciso, objetivo y cita fuentes cuando sea posible.';

    // 3. Llamar a GPT-4o usando el helper modular
    const respuesta = await askGpt4o(mensaje, systemPrompt);

    // 4. Devolver la respuesta en formato JSON
    return NextResponse.json({ respuesta });
  } catch (error: any) {
    // 5. Manejo de errores
    console.error('Error en /api/web-agent:', error);
    return NextResponse.json({ error: 'Error interno del servidor.' }, { status: 500 });
  }
}
