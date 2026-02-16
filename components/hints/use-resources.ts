import { useState, useEffect } from 'react'
import { Resource } from '@/types/database'
import { resourcesService } from '@/lib/services/resources'
import { toast } from 'sonner'

export function useResources(documentId: string | null) {
  const [resources, setResources] = useState<Resource[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const makeKey = (r: { title: string; content_or_url: string | null; type: Resource['type'] }) =>
    `${r.type}|${(r.title || '').trim().toLowerCase()}|${(r.content_or_url || '').trim().toLowerCase()}`

  // Cargar recursos del documento
  const loadResources = async () => {
    if (!documentId) {
      setResources([])
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      const data = await resourcesService.getDocumentResources(documentId)
      // Deduplicar por (type, title, content_or_url)
      const seen = new Set<string>()
      const unique: Resource[] = []
      for (const r of data) {
        const key = makeKey(r)
        if (!seen.has(key)) {
          seen.add(key)
          unique.push(r)
        }
      }
      setResources(unique)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar recursos'
      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  // Guardar un nuevo recurso (con validación de duplicados y actualización optimista)
  const saveResource = async (
    title: string,
    content_or_url: string,
    type: 'link' | 'video' | 'note' | 'ia_response'
  ): Promise<boolean> => {
    if (!documentId) {
      toast.error('No hay documento seleccionado')
      return false
    }

    const candidate = { title, content_or_url, type }
    const candidateKey = makeKey(candidate)

    // Validación local de duplicados
    const existsLocal = resources.some(r => makeKey(r) === candidateKey)
    if (existsLocal) {
      toast.warning('Esta pista ya existe')
      return false
    }

    try {
      const created = await resourcesService.createResource({
        title,
        content_or_url,
        type,
        document_id: documentId
      })
      // Actualización optimista: evitar un request extra
      setResources(prev => {
        const next = [created, ...prev]
        const seen = new Set<string>()
        return next.filter(r => {
          const key = makeKey(r)
          if (seen.has(key)) return false
          seen.add(key)
          return true
        })
      })
      toast.success('Pista guardada')
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al crear recurso'
      toast.error(errorMessage)
      return false
    }
  }

  // Actualizar un recurso existente (optimista)
  const updateResource = async (id: string, updates: Partial<Resource>) => {
    try {
      // Optimista: aplicar en memoria primero
      setResources(prev => prev.map(r => (r.id === id ? { ...r, ...updates } as Resource : r)))
      const updated = await resourcesService.updateResource(id, updates)
      // Alinear con lo que devuelve el servidor
      setResources(prev => prev.map(r => (r.id === id ? updated : r)))
      toast.success('Pista actualizada')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar la pista'
      toast.error(errorMessage)
      // Fallback: recargar lista para restaurar estado
      loadResources()
      throw err
    }
  }

  // Eliminar un recurso (optimista)
  const deleteResource = async (id: string) => {
    // Optimista: quitar primero
    const prevSnapshot = resources
    setResources(prev => prev.filter(r => r.id !== id))
    try {
      await resourcesService.deleteResource(id)
      toast.success('Pista eliminada')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al eliminar la pista'
      toast.error(errorMessage)
      // Revertir si falla
      setResources(prevSnapshot)
      throw err
    }
  }

  // Buscar recursos
  const searchResources = async (query: string) => {
    if (!documentId) return []
    
    try {
      const results = await resourcesService.searchResources(documentId, query)
      return results
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al buscar recursos'
      toast.error(errorMessage)
      return []
    }
  }

  // Obtener estadísticas
  const getStats = async () => {
    if (!documentId) return {}
    
    try {
      return await resourcesService.getResourceStats(documentId)
    } catch (err) {
      console.error('Error getting stats:', err)
      return {}
    }
  }

  // Cargar recursos cuando cambia el documentId
  useEffect(() => {
    loadResources()
  }, [documentId])

  return {
    resources,
    loading,
    error,
    saveResource,
    updateResource,
    deleteResource,
    searchResources,
    getStats,
    loadResources
  }
}