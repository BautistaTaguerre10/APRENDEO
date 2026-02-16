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

  // Eliminar un documento
  async deleteDocument(id: string): Promise<void> {
    const { error } = await supabase
      .from('documents')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting document:', error)
      throw error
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
