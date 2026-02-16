"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"
import { Document } from "@/types/database"
import { documentsService } from "@/lib/services/documents"

interface EditDocumentModalProps {
  document: Document
  open: boolean
  onOpenChange: (open: boolean) => void
  onDocumentUpdated: (updatedDocument: Document) => void
}

export default function EditDocumentModal({
  document,
  open,
  onOpenChange,
  onDocumentUpdated
}: EditDocumentModalProps) {
  const [title, setTitle] = useState(document.title)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!title.trim()) return

    try {
      setLoading(true)
      const updatedDocument = await documentsService.updateDocument(document.id, {
        title: title.trim()
      })
      
      onDocumentUpdated(updatedDocument)
      onOpenChange(false)
    } catch (error) {
      console.error("Error updating document:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setTitle(document.title)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Editar Documento</DialogTitle>
          <DialogDescription>
            Modifica el título de tu documento.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Título del documento</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Apuntes de clase, Resumen del tema..."
              required
            />
          </div>
          
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading || !title.trim()}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Guardar cambios
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}