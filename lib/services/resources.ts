import { supabase } from '@/lib/supabase'
import { Resource } from '@/types/database'

export const resourcesService = {
  // Obtener recursos de un documento
  async getDocumentResources(documentId: string): Promise<Resource[]> {
    try {
      const { data, error } = await supabase
        .from('resources')
        .select('id, title, content_or_url, type, document_id, created_at')
        .eq('document_id', documentId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error fetching resources:', error)
      return []
    }
  },

  // Crear un nuevo recurso
  async createResource(resource: {
    title: string
    content_or_url: string
    type: 'link' | 'video' | 'note' | 'ia_response'
    document_id: string
  }): Promise<Resource> {
    try {
      // Validar y convertir datos requeridos
      const title = String(resource.title || '').trim()
      const content_or_url = String(resource.content_or_url || '').trim()
      const document_id = String(resource.document_id || '').trim()

      if (!title) {
        throw new Error('El título es requerido')
      }
      if (!content_or_url) {
        throw new Error('El contenido es requerido')
      }
      if (!document_id) {
        throw new Error('El ID del documento es requerido')
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('Usuario no autenticado')
      }

      const { data, error } = await supabase
        .from('resources')
        .insert({
          title,
          content_or_url,
          type: resource.type,
          document_id,
        })
        .select('id, title, content_or_url, type, document_id, created_at')
        .single()

      if (error) {
        console.error('Supabase error:', error)
        throw new Error(`Error de base de datos: ${error.message}`)
      }
      if (!data) {
        throw new Error('No se pudo crear el recurso')
      }

      return data as Resource
    } catch (error) {
      console.error('Error creating resource:', error)
      throw error
    }
  },

  // Actualizar un recurso
  async updateResource(id: string, updates: Partial<Resource>): Promise<Resource> {
    try {
      const { data, error } = await supabase
        .from('resources')
        .update(updates)
        .eq('id', id)
        .select('id, title, content_or_url, type, document_id, created_at')
        .single()

      if (error) throw error
      return data as Resource
    } catch (error) {
      console.error('Error updating resource:', error)
      throw error
    }
  },

  // Eliminar un recurso
  async deleteResource(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('resources')
        .delete()
        .eq('id', id)

      if (error) throw error
    } catch (error) {
      console.error('Error deleting resource:', error)
      throw error
    }
  },

  // Buscar recursos
  async searchResources(documentId: string, query: string): Promise<Resource[]> {
    try {
      const { data, error } = await supabase
        .from('resources')
        .select('id, title, content_or_url, type, document_id, created_at')
        .eq('document_id', documentId)
        .or(`title.ilike.%${query}%,content_or_url.ilike.%${query}%`)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error searching resources:', error)
      return []
    }
  },

  // Obtener estadísticas de recursos
  async getResourceStats(documentId: string) {
    try {
      const { data, error } = await supabase
        .from('resources')
        .select('type')
        .eq('document_id', documentId)

      if (error) throw error

      const stats = data?.reduce((acc, resource) => {
        acc[resource.type] = (acc[resource.type] || 0) + 1
        return acc
      }, {} as Record<string, number>) || {}

      return stats
    } catch (error) {
      console.error('Error getting resource stats:', error)
      return {}
    }
  }
}