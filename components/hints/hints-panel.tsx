'use client'

import { useState, useEffect, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, Plus, RefreshCw, Filter } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useResources } from './use-resources'
import ResourceCard from './resource-card'
import { ResourceForm } from './resource-form'
import { HintsPanelProps, Resource, NewResourceData } from './types'

const HintsPanel: React.FC<HintsPanelProps> = ({ documentId }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState<string>('all')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingResource, setEditingResource] = useState<Resource | null>(null)

  const { user } = useAuth()
  const {
    resources,
    loading,
    loadResources,
    saveResource,
    updateResource,
    deleteResource
  } = useResources(documentId)

  // Filtrar recursos
  const filteredResources = useMemo(() => {
    let filtered = resources

    if (searchTerm) {
      filtered = filtered.filter(resource =>
        resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.content_or_url?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (selectedType !== 'all') {
      filtered = filtered.filter(resource => resource.type === selectedType)
    }

    return filtered.sort((a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
  }, [resources, searchTerm, selectedType])

  // Manejar guardar recurso
  const handleSaveResource = async (data: NewResourceData): Promise<boolean> => {
    try {
      if (editingResource) {
        await updateResource(editingResource.id, data)
        return true
      } else {
        return await saveResource(
          data.title,
          data.content_or_url,
          data.type as 'link' | 'video' | 'note' | 'ia_response'
        )
      }
    } catch (error) {
      return false
    }
  }

  // Manejar editar recurso
  const handleEditResource = (resource: Resource) => {
    setEditingResource(resource)
    setIsFormOpen(true)
  }

  // Manejar eliminar recurso
  const handleDeleteResource = async (id: string) => {
    await deleteResource(id)
  }

  // Cerrar formulario
  const handleCloseForm = () => {
    setIsFormOpen(false)
    setEditingResource(null)
  }

  // Abrir formulario para nuevo recurso
  const handleNewResource = () => {
    setEditingResource(null)
    setIsFormOpen(true)
  }

  if (!user) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="text-center p-6">
          <div className="text-4xl mb-4">🔒</div>
          <p className="text-gray-600">Inicia sesión para ver las pistas</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-slate-50/50">
      {/* Header y Filtros */}
      <div className="flex-none px-4 py-3 bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-10 space-y-3">
        {/* Search Bar Row */}
        <div className="flex gap-2 items-center">
          <div className="relative flex-1 group">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
            <Input
              placeholder="Buscar pistas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-10 bg-slate-100/50 border-transparent focus:bg-white focus:border-blue-200 focus:ring-4 focus:ring-blue-500/10 rounded-xl transition-all"
            />
          </div>
          <Button
            onClick={handleNewResource}
            size="icon"
            className="h-10 w-10 shrink-0 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-200 hover:shadow-blue-300 transition-all"
            title="Nueva pista"
          >
            <Plus className="h-5 w-5" />
          </Button>
        </div>

        {/* Filters Row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="h-8 text-xs w-auto border-slate-200 bg-white shadow-sm rounded-lg hover:bg-slate-50 gap-2 px-2.5">
                <Filter className="w-3 h-3 text-slate-500" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todo</SelectItem>
                <SelectItem value="note">Notas</SelectItem>
                <SelectItem value="link">Enlaces</SelectItem>
                <SelectItem value="video">Videos</SelectItem>
                <SelectItem value="ia_response">IA</SelectItem>
              </SelectContent>
            </Select>

            {filteredResources.length > 0 && (
              <span className="text-[10px] font-medium px-2 py-1 bg-slate-100 text-slate-500 rounded-md">
                {filteredResources.length} {filteredResources.length === 1 ? 'pista' : 'pistas'}
              </span>
            )}
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={loadResources}
            disabled={loading}
            className="h-8 w-8 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full"
            title="Actualizar"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Contenido */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-3">
            <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
            <p className="text-xs font-medium">Cargando pistas...</p>
          </div>
        ) : filteredResources.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in-95 duration-300">
            {resources.length === 0 ? (
              <div className="max-w-xs space-y-4">
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto text-blue-500 mb-2 rotate-3 hover:rotate-6 transition-transform">
                  <Plus className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-800 mb-1">Colección vacía</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Este documento aún no tiene pistas. ¡Agrega enlaces, notas o videos importantes!
                  </p>
                </div>
                <Button
                  onClick={handleNewResource}
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md shadow-blue-200"
                  size="sm"
                >
                  Crear primera pista
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-4xl">🔍</div>
                <p className="text-sm text-slate-500 font-medium">
                  No hay pistas que coincidan
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchTerm('')
                    setSelectedType('all')
                  }}
                  className="rounded-lg text-xs"
                >
                  Limpiar filtros
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 pb-20">
            {filteredResources.map((resource) => (
              <ResourceCard
                key={resource.id}
                resource={resource}
                onEdit={handleEditResource}
                onDelete={handleDeleteResource}
              />
            ))}
          </div>
        )}
      </div>

      {/* Formulario */}
      <ResourceForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSave={handleSaveResource}
        editingResource={editingResource}
        isLoading={loading}
      />
    </div>
  )
}

export default HintsPanel