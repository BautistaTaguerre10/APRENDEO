"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Plus, ArrowLeft, Edit3, Trash2 } from "lucide-react"
import { Zone } from "@/types/database"

interface ZoneHeaderProps {
  zone: Zone
  onCreateDocument: () => void
  onEditZone: () => void
  onDeleteZone: () => void
}

export default function ZoneHeader({ zone, onCreateDocument, onEditZone, onDeleteZone }: ZoneHeaderProps) {
  const router = useRouter()

  return (
    <div className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-3 md:py-5">
        {/* Back button */}
        <button
          onClick={() => router.push("/dashboard")}
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-3 -ml-1 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver</span>
        </button>

        {/* Title row */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="text-xl md:text-2xl font-bold text-slate-900 leading-tight truncate">
              {zone.title}
            </h1>
            {zone.description && (
              <p className="text-sm text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                {zone.description}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={onEditZone}
              className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              title="Editar zona"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={onDeleteZone}
              className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
              title="Eliminar zona"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* New Document Button – full width on mobile */}
        <Button
          onClick={onCreateDocument}
          className="w-full md:w-auto mt-4 bg-purple-600 hover:bg-purple-700 text-white shadow-sm rounded-xl h-10"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Documento
        </Button>
      </div>
    </div>
  )
}
