import { supabase } from '../supabase'
import { Document } from '@/types/database'

export const documentsService = {
  // Obtener documentos de una zona
  async getZoneDocuments(zoneId: string): Promise<Document[]> {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('zone_id', zoneId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching documents:', error)
      throw error
    }

    return data || []
  },

  // Obtener un documento por ID
  async getDocument(id: string): Promise<Document | null> {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching document:', error, JSON.stringify(error, null, 2))
      throw new Error(`Supabase error: ${error.message || JSON.stringify(error)}`)
    }

    return data
  },

  // Crear un nuevo documento
  async createDocument(document: Omit<Document, 'id' | 'created_at'>): Promise<Document> {
    // Verificar que el usuario esté autenticado
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError) {
      console.error('Authentication error:', authError)
      throw new Error(`Authentication failed: ${authError.message}`)
    }
    
    if (!user) {
      throw new Error('User not authenticated. Please log in to create documents.')
    }
    
    // Verificar que la zona pertenece al usuario
    const { data: zone, error: zoneError } = await supabase
      .from('zones')
      .select('user_id')
      .eq('id', document.zone_id)
      .single()
    
    if (zoneError) {
      console.error('Error fetching zone:', zoneError)
      throw new Error(`Failed to verify zone ownership: ${zoneError.message}`)
    }
    
    if (!zone || zone.user_id !== user.id) {
      throw new Error('You do not have permission to create documents in this zone.')
    }

    const documentData = {
      zone_id: document.zone_id,
      title: document.title,
      content: document.content,
      shared: document.shared,
      public: document.public
    }

    console.log('Intentando insertar documento con datos:', documentData)

    const { data, error } = await supabase
      .from('documents')
      .insert(documentData)
      .select()
      .single()

    if (error) {
      console.error('Supabase error creating document:', error)
      const errorDetails = {
        message: error.message || 'Unknown error',
        details: error.details || '',
        hint: error.hint || '',
        code: error.code || ''
      }
      console.error('Error details object:', errorDetails)
      throw new Error(error.message || JSON.stringify(error))
    }

    if (!data) {
      throw new Error('No data returned from document creation')
    }

    return data
  },

  // Actualizar un documento
  async updateDocument(id: string, updates: Partial<Omit<Document, 'id' | 'created_at'>>): Promise<Document> {
    const { data, error } = await supabase
      .from('documents')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating document:', error)
      throw error
    }

    return data
  },

  // Eliminar un documento (y sus datos asociados)
  async deleteDocument(id: string): Promise<void> {
    const describeError = (err: any) => {
      if (!err) return "Error desconocido"
      if (typeof err === "string") return err
      const anyErr = err as any
      return (
        anyErr.message ||
        anyErr.details ||
        anyErr.hint ||
        (anyErr.code ? `Error código ${anyErr.code}` : JSON.stringify(anyErr))
      )
    }

    try {
      const { error: resourcesError } = await supabase
        .from('resources')
        .delete()
        .eq('document_id', id)

      if (resourcesError) {
        console.error('Error deleting resources for document:', resourcesError)
        throw new Error(`Error al borrar recursos del documento: ${describeError(resourcesError)}`)
      }

      const { error: messagesError } = await supabase
        .from('chat_messages')
        .delete()
        .eq('document_id', id)

      if (messagesError) {
        console.error('Error deleting chat messages for document:', messagesError)
        throw new Error(`Error al borrar mensajes de chat del documento: ${describeError(messagesError)}`)
      }

      const { error: embeddingsError } = await supabase
        .from('embeddings')
        .delete()
        .eq('document_id', id)

      if (embeddingsError) {
        // Si la tabla embeddings no existe en este proyecto, solo avisamos en consola
        const msg = describeError(embeddingsError)
        console.error('Error deleting embeddings for document:', embeddingsError)
        if (!msg.toLowerCase().includes('embeddings') || !msg.toLowerCase().includes('does not exist')) {
          throw new Error(`Error al borrar embeddings del documento: ${msg}`)
        }
      }

      const { error } = await supabase
        .from('documents')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Error deleting document:', error)
        throw new Error(`Error al borrar el documento: ${describeError(error)}`)
      }
    } catch (error: any) {
      console.error('Error in cascade deleteDocument:', error)
      throw error instanceof Error ? error : new Error(describeError(error))
    }
  },

  // Obtener documentos recientes del usuario (a través de zonas)
  async getRecentDocuments(userId: string, limit: number = 10): Promise<Document[]> {
    const { data, error } = await supabase
      .from('documents')
      .select('*, zones!inner(id, user_id)')
      .eq('zones.user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('Error fetching recent documents:', error)
      throw error
    }

    // Filtrar los campos de zones del resultado
    return (data || []).map(doc => ({
      id: doc.id,
      zone_id: doc.zone_id,
      title: doc.title,
      content: doc.content,
      shared: doc.shared,
      public: doc.public,
      created_at: doc.created_at
    }))
  }
}
