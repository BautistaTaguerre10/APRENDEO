"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Plus } from "lucide-react"
import { Resource } from "@/types/database"
import { resourcesService } from "@/lib/services/resources"
import ResourceForm from "./resources/resource-form"

interface AddResourceModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  documentId: string
  onResourceAdded: (resource: Resource) => void
}

export default function AddResourceModal({ 
  open, 
  onOpenChange, 
  documentId, 
  onResourceAdded 
}: AddResourceModalProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (data: {
    type: Resource['type']
    title: string
    content: string
  }) => {
    setLoading(true)
    setError("")
    
    try {
      console.log('Iniciando creación de recurso:', data)
      
      const resource = await resourcesService.createResource({
        document_id: documentId,
        type: data.type,
        title: data.title,
        content_or_url: data.content,
      })
      
      console.log('Recurso creado directamente:', resource)
      onResourceAdded(resource)
      onOpenChange(false)
    } catch (error) {
      console.error('Error creating resource:', error)
      
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          setError('La solicitud tardó demasiado tiempo. Por favor, inténtalo de nuevo.')
        } else if (error.message.includes('fetch')) {
          setError('Error de conexión. Verifica tu internet e inténtalo de nuevo.')
        } else if (error.message.includes('JWT')) {
          setError('Sesión expirada. Por favor, inicia sesión nuevamente.')
        } else {
          setError(error.message)
        }
      } else {
        setError('Error inesperado al crear la pista. Inténtalo de nuevo.')
      }
    } finally {
      console.log('Finalizando creación de recurso')
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full h-[100dvh] max-w-none rounded-none border-0 p-4 bg-background md:h-auto md:max-w-[500px] md:rounded-lg md:border md:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Nueva Pista
          </DialogTitle>
          <DialogDescription>
            Agrega una nueva pista o recurso para ayudarte con tu estudio
          </DialogDescription>
        </DialogHeader>

        <ResourceForm
          initialData={{ type: 'note', title: '', content: '' }}
          onSubmit={handleSubmit}
          submitLabel="Crear Pista"
          loading={loading}
          error={error}
          onCancel={() => {
            if (loading) {
              setLoading(false)
              setError('Operación cancelada por el usuario')
            }
            onOpenChange(false)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
