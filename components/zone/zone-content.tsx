"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, FileText, Plus } from "lucide-react"
import { Document } from "@/types/database"
import DocumentCard from "./document-card"

interface ZoneContentProps {
  documents: Document[]
  searchQuery: string
  onSearchChange: (query: string) => void
  onEditDocument: (document: Document) => void
  onDeleteDocument: (document: Document) => void
  onCreateDocument: () => void
  formatTimeAgo: (date: Date) => string
}

export default function ZoneContent({
  documents,
  searchQuery,
  onSearchChange,
  onEditDocument,
  onDeleteDocument,
  onCreateDocument,
  formatTimeAgo
}: ZoneContentProps) {
  const filteredDocuments = documents.filter(
    (document) =>
      document.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-8">
      {/* Search Bar */}
      <div className="relative w-full max-w-md mb-5">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input
          placeholder="Buscar documentos..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 h-10 bg-white border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 w-full"
        />
      </div>

      {/* Documents Grid */}
      {filteredDocuments.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          {filteredDocuments.map((document) => (
            <DocumentCard
              key={document.id}
              document={document}
              onEdit={onEditDocument}
              onDelete={onDeleteDocument}
              formatTimeAgo={formatTimeAgo}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 px-4">
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-blue-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-800 mb-1">
            {searchQuery ? "Sin resultados" : "Sin documentos"}
          </h3>
          <p className="text-sm text-slate-500 mb-6 max-w-xs mx-auto">
            {searchQuery
              ? `No hay documentos que coincidan con "${searchQuery}"`
              : "Crea tu primer documento para comenzar"
            }
          </p>
          {!searchQuery && (
            <Button
              onClick={onCreateDocument}
              className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm rounded-xl"
            >
              <Plus className="w-4 h-4 mr-2" />
              Crear documento
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
