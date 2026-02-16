import { supabase } from '../supabase'
import { ChatMessage } from '@/types/database'

// Obtener mensajes de chat por documento
export async function getChatMessages(documentId: string): Promise<ChatMessage[]> {
  console.log('Intentando obtener mensajes para el documento:', documentId);
  try {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('document_id', documentId)
      .order('created_at', { ascending: true })
    
    if (error) {
      console.error('Error al obtener mensajes:', error);
      throw error;
    }

    console.log('Mensajes obtenidos:', data?.length || 0);
    return data as ChatMessage[];
  } catch (e) {
    console.error('Error en getChatMessages:', e);
    throw new Error(`Error al obtener mensajes: ${e.message}`);
  }
}

// Guardar un nuevo mensaje de chat
export async function saveChatMessage(message: Omit<ChatMessage, 'id' | 'created_at'>): Promise<ChatMessage> {
  console.log('Intentando guardar mensaje:', message);
  try {
    const { data, error } = await supabase
      .from('chat_messages')
      .insert([message])
      .select()
      .single()
    
    if (error) {
      console.error('Error al guardar mensaje:', error);
      throw error;
    }

    console.log('Mensaje guardado exitosamente:', data);
    return data as ChatMessage;
  } catch (e) {
    console.error('Error en saveChatMessage:', e);
    throw new Error(`Error al guardar mensaje: ${e.message}`);
  }
}