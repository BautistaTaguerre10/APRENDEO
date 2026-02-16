import { supabase } from '../supabase'
import { Zone } from '@/types/database'
import { documentsService } from './documents'

export const zonesService = {
  // Obtener todas las zonas del usuario
  async getUserZones(userId: string): Promise<Zone[]> {
    const { data, error } = await supabase
      .from('zones')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching zones:', error)
      throw error
    }

    return data || []
  },

  // Obtener una zona por ID
  async getZone(id: string): Promise<Zone> {
    const { data, error } = await supabase
      .from('zones')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching zone:', error)
      throw error
    }

    return data
  },

  // Crear una nueva zona
  async createZone(zone: Omit<Zone, 'id' | 'created_at'>): Promise<Zone> {
    const { data, error } = await supabase
      .from('zones')
      .insert(zone)
      .select()
      .single()

    if (error) {
      console.error('Error creating zone:', error)
      throw error
    }

    return data
  },

  // Actualizar una zona
  async updateZone(id: string, updates: Partial<Omit<Zone, 'id' | 'created_at'>>): Promise<Zone> {
    const { data, error } = await supabase
      .from('zones')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating zone:', error)
      throw error
    }

    return data
  },

  // Eliminar una zona
  async deleteZone(id: string): Promise<void> {
    // Primero, obtener y eliminar todos los documentos de la zona
    const documents = await documentsService.getZoneDocuments(id)
    const deletePromises = documents.map(doc => documentsService.deleteDocument(doc.id))
    await Promise.all(deletePromises)

    // Luego, eliminar la zona
    const { error } = await supabase
      .from('zones')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting zone:', error)
      throw error
    }
  }
}