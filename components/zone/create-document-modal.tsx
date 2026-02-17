"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Loader2, X, FileText } from "lucide-react"
import { documentsService } from "@/lib/services/documents"
import { Zone } from "@/types/database"
import { supabase } from "@/lib/supabase"

interface CreateDocumentModalProps {
  zone: Zone
  open: boolean
  onOpenChange: (open: boolean) => void
  onDocumentCreated: () => void
}

export default function CreateDocumentModal({ zone, open, onOpenChange, onDocumentCreated }: CreateDocumentModalProps) {
  const [newDocumentTitle, setNewDocumentTitle] = useState("")
  const [creatingDocument, setCreatingDocument] = useState(false)
  const router = useRouter()

  const handleCreateDocument = async () => {
    if (!zone || !newDocumentTitle.trim()) return

    try {
      setCreatingDocument(true)

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('Usuario no autenticado')
      }

      const newDocument = await documentsService.createDocument({
        zone_id: zone.id,
        user_id: user.id,
        title: newDocumentTitle.trim(),
        content: { type: 'doc', content: [{ type: 'paragraph' }] },
        shared: false,
        public: true,
        updated_at: new Date().toISOString(),
        embedding: null
      })

      setNewDocumentTitle("")
      onOpenChange(false)
      onDocumentCreated()

      router.push(`/document/${newDocument.id}`)
    } catch (error: any) {
      console.error("Error creating document:", error);
      const errorMessage = error?.message || error?.details || error?.hint || 'Error desconocido';
      alert(`Error al crear el documento: ${errorMessage}`)
    } finally {
      setCreatingDocument(false)
    }
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center z-50"
      onClick={() => onOpenChange(false)}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl p-5 sm:mx-4 animate-in slide-in-from-bottom-4 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center">
              <FileText className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Nuevo Documento</h2>
              <p className="text-xs text-purple-500">En "{zone.title}"</p>
            </div>
          </div>
          <button
            onClick={() => onOpenChange(false)}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input */}
        <div className="mb-5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 ml-1 mb-1.5 block">
            Título del documento
          </label>
          <Input
            placeholder="Ej: Introducción al tema..."
            value={newDocumentTitle}
            onChange={(e) => setNewDocumentTitle(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleCreateDocument()}
            className="h-11 bg-slate-50 border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20"
            autoFocus
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={creatingDocument}
            className="flex-1 rounded-xl h-11 text-slate-600"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleCreateDocument}
            disabled={creatingDocument || !newDocumentTitle.trim()}
            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white rounded-xl h-11 shadow-lg shadow-purple-200 disabled:opacity-50"
          >
            {creatingDocument ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creando...</span>
              </div>
            ) : (
              "Crear Documento"
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}