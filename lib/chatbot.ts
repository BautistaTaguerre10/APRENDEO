import { askGpt4o } from './openai';

/**
 * Multi-agente inteligente que combina OpenAI, búsqueda web y análisis de contexto.
 * @param mensaje Mensaje del usuario a enviar al agente.
 * @param documentId ID del documento actual para contexto.
 * @param documentContent Contenido del documento actual.
 * @returns Respuesta del agente en formato string.
 */
export async function fetchChatbotResponse(
  mensaje: string, 
  documentId?: string, 
  documentContent?: string,
  forceAnalysis?: boolean
): Promise<string> {
  try {
    // Verificar que la API key esté disponible
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY no está configurada');
    }

    // Determinar si necesita búsqueda web (a menos que sea análisis forzado)
    const needsWebSearch = !forceAnalysis && detectWebSearchNeed(mensaje);
    
    // Obtener pistas del documento si está disponible
    let hintsContext = '';
    if (documentId) {
      hintsContext = await getDocumentHints(documentId);
    }

    // Construir contexto completo según el modo
    let systemPrompt;
    
    if (forceAnalysis) {
      systemPrompt = `Eres un analista experto de documentos para Aprendeo. Tu tarea es analizar profundamente el contenido del documento y proporcionar insights valiosos.

Modo: ANÁLISIS DE DOCUMENTO

Contexto del documento:
${documentContent ? `Contenido completo: ${documentContent}` : 'No hay documento disponible para analizar'}

${hintsContext ? `Pistas y recursos relacionados:\n${hintsContext}` : ''}

Proporciona un análisis detallado que incluya:
- Resumen del contenido
- Puntos clave identificados
- Sugerencias de mejora
- Áreas que podrían necesitar más desarrollo
- Conexiones con conceptos relacionados

Responde en español de manera estructurada y educativa.`;
    } else {
      systemPrompt = `Eres un asistente multi-agente inteligente para Aprendeo, una aplicación de documentos educativos. 

Capacidades:
- Ayudar con preguntas sobre la aplicación
- Analizar y responder sobre el contenido del documento actual
- Usar pistas y recursos relacionados
- Realizar búsquedas web cuando sea necesario

Contexto del documento actual:
${documentContent ? `Contenido: ${documentContent.substring(0, 1000)}...` : 'No hay documento abierto'}

${hintsContext ? `Pistas y recursos disponibles:\n${hintsContext}` : ''}

Responde de manera clara, útil y educativa en español.`;
    }

    let finalMessage = mensaje;

    // Si necesita búsqueda web, usar el web-agent
    if (needsWebSearch) {
      try {
        const webSystemPrompt = `Eres un asistente de investigación de Aprendeo. Tu objetivo es ayudar a los usuarios a encontrar información relevante en la web. Cuando un usuario pida referencias, enlaces o videos sobre un tema, sigue estas instrucciones:

1.  **Proporciona una respuesta breve y útil** a la consulta del usuario.
2.  **Incluye una sección de "Recursos Adicionales"** al final de tu respuesta.
3.  En esa sección, **proporciona 2-3 enlaces web** y **1-2 enlaces de YouTube** que sean relevantes para la consulta o tema solicitado.
4.  **Formatea los enlaces** usando Markdown (ejemplo: [Título](URL)).
5.  Si el usuario pide específicamente videos, prioriza enlaces de YouTube.

**Importante:** Tu capacidad para proporcionar enlaces es muy valorada por nuestros usuarios. Haz tu mejor esfuerzo para encontrar recursos útiles y videos relevantes. Responde siempre en español.`;
        
        const webResponse = await askGpt4o(mensaje, webSystemPrompt);
        return webResponse; // Devolver la respuesta directamente

      } catch (webError) {
        console.log('Web search failed, continuing with regular response:', webError);
        // Si la búsqueda web falla, continúa con la respuesta normal
      }
    }
    
    // Si es análisis forzado, ajustar el mensaje
    if (forceAnalysis && documentContent) {
      finalMessage = `Analiza este documento: ${mensaje}\n\nContenido a analizar: ${documentContent}`;
    }

    // Llamar a la API de OpenAI con contexto completo
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: finalMessage
          }
        ],
        max_tokens: 800,
        temperature: 0.7
      }),
    });

    // Manejo de errores HTTP
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Error de OpenAI: ${response.status} - ${errorData.error?.message || 'Error desconocido'}`);
    }

    // Parsear la respuesta JSON
    const data = await response.json();
    const respuesta = data.choices?.[0]?.message?.content;
    
    if (!respuesta) {
      throw new Error('Respuesta inválida de OpenAI');
    }

    return respuesta.trim();
  } catch (error: any) {
    // Loguea y propaga el error
    console.error('Error en fetchChatbotResponse:', error);
    throw error;
  }
}

/**
 * Detecta si una pregunta necesita búsqueda web
 */
function detectWebSearchNeed(mensaje: string): boolean {
  const webKeywords = [
    'buscar', 'información sobre', 'qué es', 'cómo funciona', 'últimas noticias',
    'investigar', 'datos actuales', 'estadísticas', 'definición de',
    'explicar', 'historia de', 'ejemplos de', 'comparar con', 'video de', 'enlaces a', 'links a'
  ];
  
  const lowerMessage = mensaje.toLowerCase();
  return webKeywords.some(keyword => lowerMessage.includes(keyword));
}

/**
 * Obtiene las pistas del documento para contexto
 */
async function getDocumentHints(documentId: string): Promise<string> {
  try {
    // Simular obtención de pistas - en una implementación real,
    // esto haría una consulta a la base de datos
    return 'Pistas del documento: [Las pistas se cargarían desde la base de datos]';
  } catch (error) {
    console.error('Error obteniendo pistas:', error);
    return '';
  }
}

/**
 * Genera un mini consejo IA para mostrar en las pistas del documento
 * @param {string} contexto - Contexto del documento o pista
 * @returns {Promise<string>} - Mini consejo generado por IA
 */
export async function generarMiniConsejo(contexto: string): Promise<string> {
  const systemPrompt = `Eres un asistente educativo experto en dar mini consejos útiles y motivadores para el aprendizaje. Genera un consejo breve (1-2 frases) relacionado con el siguiente contexto o tema. Responde siempre en español.`;
  return await askGpt4o("Dame un mini consejo para este contexto: " + contexto, systemPrompt);
}