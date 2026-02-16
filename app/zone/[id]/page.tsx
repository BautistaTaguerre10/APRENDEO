"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Loader2, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import { zonesService } from "@/lib/services/zones"
import { documentsService } from "@/lib/services/documents"
import { Zone, Document } from "@/types/database"
import ZoneHeader from "@/components/zone/zone-header"
import ZoneContent from "@/components/zone/zone-content"
import CreateDocumentModal from "@/components/zone/create-document-modal"
import EditZoneModal from "@/components/edit-zone-modal"
import EditDocumentModal from "@/components/document/edit-document-modal"
import DeleteZoneModal from "@/components/zone/delete-zone-modal"
import DeleteDocumentModal from "@/components/document/delete-document-modal"

export default function ZonePage() {
  const [zone, setZone] = useState<Zone | null>(null)
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [showCreateDocument, setShowCreateDocument] = useState(false)
  const [editingZone, setEditingZone] = useState<Zone | null>(null)
  const [editingDocument, setEditingDocument] = useState<Document | null>(null)
  const [deletingZone, setDeletingZone] = useState<Zone | null>(null)
  const [deletingDocument, setDeletingDocument] = useState<Document | null>(null)

  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const zoneId = params.id as string

  // Redirigir si no está autenticado
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login")
    }
  }, [user, authLoading, router])

  // Cargar zona y documentos
  useEffect(() => {
    if (user && zoneId) {
      loadZoneAndDocuments()
    }
  }, [user, zoneId])

  const loadZoneAndDocuments = async () => {
    try {
      setLoading(true)
      
      // Cargar zona
      const zoneData = await zonesService.getZone(zoneId)
      setZone(zoneData)
      
      // Cargar documentos
      const documentsData = await documentsService.getZoneDocuments(zoneId)
      setDocuments(documentsData)
    } catch (error) {
      console.error("Error loading zone and documents:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDocumentCreated = () => {
    loadZoneAndDocuments()
  }

  const formatTimeAgo = (date: Date): string => {
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return "Hace menos de 1 hora"
    if (diffInHours < 24) return `Hace ${diffInHours} horas`
    
    const diffInDays = Math.floor(diffInHours / 24)
    if (diffInDays === 1) return "Ayer"
    if (diffInDays < 7) return `Hace ${diffInDays} días`
    
    return date.toLocaleDateString("es-ES")
  }

  const handleZoneUpdated = (updatedZone: Zone) => {
    setZone(updatedZone)
    setEditingZone(null)
  }

  const handleZoneDeleted = () => {
    router.push("/dashboard")
  }

  const handleDocumentUpdated = (updatedDocument: Document) => {
    setDocuments(documents.map(doc => 
      doc.id === updatedDocument.id ? updatedDocument : doc
    ))
    setEditingDocument(null)
  }

  const handleDocumentDeleted = (deletedDocument: Document) => {
    setDocuments(documents.filter(doc => doc.id !== deletedDocument.id))
    setDeletingDocument(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
          <span className="text-muted-foreground">Cargando zona...</span>
        </div>
      </div>
    )
  }

  if (!zone) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-foreground mb-2">Zona no encontrada</h1>
          <p className="text-muted-foreground mb-4">La zona que buscas no existe o no tienes acceso a ella.</p>
          <Button onClick={() => router.push("/dashboard")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al Dashboard
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <ZoneHeader
        zone={zone}
        onCreateDocument={() => setShowCreateDocument(true)}
        onEditZone={() => setEditingZone(zone)}
        onDeleteZone={() => setDeletingZone(zone)}
      />
      
      <ZoneContent
        documents={documents}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onEditDocument={setEditingDocument}
        onDeleteDocument={setDeletingDocument}
        onCreateDocument={() => setShowCreateDocument(true)}
        formatTimeAgo={formatTimeAgo}
      />

      <CreateDocumentModal
        zone={zone}
        open={showCreateDocument}
        onOpenChange={setShowCreateDocument}
        onDocumentCreated={handleDocumentCreated}
      />
      
      {editingZone && (
         <EditZoneModal
           zone={editingZone}
           open={!!editingZone}
           onOpenChange={(open) => !open && setEditingZone(null)}
           onZoneUpdated={handleZoneUpdated}
         />
       )}
       
       {editingDocument && (
         <EditDocumentModal
           document={editingDocument}
           open={!!editingDocument}
           onOpenChange={(open) => !open && setEditingDocument(null)}
           onDocumentUpdated={handleDocumentUpdated}
         />
       )}
       
       {deletingZone && (
         <DeleteZoneModal
           zone={deletingZone}
           open={!!deletingZone}
           onOpenChange={(open) => !open && setDeletingZone(null)}
           onZoneDeleted={handleZoneDeleted}
         />
       )}
       
       {deletingDocument && (
         <DeleteDocumentModal
           document={deletingDocument}
           open={!!deletingDocument}
           onOpenChange={(open) => !open && setDeletingDocument(null)}
           onDocumentDeleted={() => handleDocumentDeleted(deletingDocument)}
         />
       )}
    </div>
  )
}
