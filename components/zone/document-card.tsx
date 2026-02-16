"use client"

import { useRouter } from "next/navigation"
import { FileText, Calendar, Edit3, Trash2, Globe, Lock } from "lucide-react"
import { Document } from "@/types/database"

interface DocumentCardProps {
  document: Document
  onEdit: (document: Document) => void
  onDelete: (document: Document) => void
  formatTimeAgo: (date: Date) => string
}

export default function DocumentCard({ document, onEdit, onDelete, formatTimeAgo }: DocumentCardProps) {
  const router = useRouter()

  return (
    <div
      className="group relative bg-white border border-slate-100 rounded-2xl p-4 shadow-sm hover:shadow-md active:shadow-sm transition-all duration-200 cursor-pointer flex flex-col gap-3"
      onClick={() => router.push(`/document/${document.id}`)}
    >
      {/* Actions – always visible on mobile, hover on desktop */}
      <div className="absolute top-3 right-3 flex gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <button
          onClick={(e) => {
            e.stopPropagation()
            onEdit(document)
          }}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-blue-100 hover:text-blue-600 transition-colors"
          title="Editar"
        >
          <Edit3 className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onDelete(document)
          }}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-red-100 hover:text-red-500 transition-colors"
          title="Eliminar"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Status badge */}
      <div className="flex items-center gap-2 pr-16">
        <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md ${document.public ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-500'}`}>
          {document.public ? <Globe className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
          {document.public ? "Público" : "Privado"}
        </span>
      </div>

      {/* Title */}
      <h3 className="font-semibold text-slate-800 leading-tight line-clamp-2 text-base">
        {document.title}
      </h3>

      {/* Footer */}
      <div className="flex items-center gap-3 mt-auto text-xs text-slate-400">
        <div className="flex items-center gap-1">
          <FileText className="w-3.5 h-3.5" />
          <span>Documento</span>
        </div>
        <div className="flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" />
          <span>{formatTimeAgo(new Date(document.created_at))}</span>
        </div>
      </div>
    </div>
  )
}