"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Edit } from "lucide-react"
import { Resource } from "@/types/database"
import { supabase } from "@/lib/supabase"
import ResourceForm from "./resources/resource-form"

interface EditResourceModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  resource: Resource
  onResourceUpdated: (resource: Resource) => void
}

export default function EditResourceModal({ 
  open, 
  onOpenChange, 
  resource,
  onResourceUpdated 
}: EditResourceModalProps) {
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
      const { data: { session } } = await supabase.auth.getSession()
      const token = session?.access_token
      
      if (!token) {
        throw new Error('No se pudo obtener el token de autenticación')
      }
      
      const response = await fetch(`/api/resources/${resource.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          type: data.type,
          title: data.title,
          content_or_url: data.content,
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Error al actualizar la pista')
      }

      const updatedResource = await response.json()
      onResourceUpdated(updatedResource)
      onOpenChange(false)
    } catch (error) {
      console.error('Error updating resource:', error)
      
      if (error instanceof Error) {
        setError(error.message)
      } else {
        setError('Error inesperado al actualizar la pista')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full h-[100dvh] max-w-none rounded-none border-0 p-4 bg-background md:h-auto md:max-w-[500px] md:rounded-lg md:border md:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit className="w-5 h-5" />
            Editar Pista
          </DialogTitle>
          <DialogDescription>
            Modifica la información de esta pista
          </DialogDescription>
        </DialogHeader>

        <ResourceForm
          initialData={{
            type: resource.type,
            title: resource.title,
            content: resource.content_or_url || ""
          }}
          onSubmit={handleSubmit}
          submitLabel="Guardar Cambios"
          loading={loading}
          error={error}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}
