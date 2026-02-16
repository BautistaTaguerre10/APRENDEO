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
import { Loader2, AlertTriangle } from "lucide-react"
import { Document } from "@/types/database"
import { documentsService } from "@/lib/services/documents"

interface DeleteDocumentModalProps {
  document: Document
  open: boolean
  onOpenChange: (open: boolean) => void
  onDocumentDeleted: () => void
}

export default function DeleteDocumentModal({
  document,
  open,
  onOpenChange,
  onDocumentDeleted
}: DeleteDocumentModalProps) {
  const [loading, setLoading] = useState(false)

  const handleDelete = async () => {
    try {
      setLoading(true)
      await documentsService.deleteDocument(document.id)
      onDocumentDeleted()
      onOpenChange(false)
    } catch (error) {
      console.error("Error deleting document:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <DialogTitle className="text-left">Eliminar Documento</DialogTitle>
              <DialogDescription className="text-left">
                Esta acción no se puede deshacer.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        
        <div className="py-4">
          <p className="text-sm text-slate-600">
            ¿Estás seguro de que quieres eliminar el documento <strong>"{document.title}"</strong>?
          </p>
          <p className="text-sm text-slate-600 mt-2">
            Todo el contenido y recursos asociados a este documento serán eliminados permanentemente.
          </p>
        </div>
        
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button 
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Eliminar documento
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}