"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Sidebar from "@/components/sidebar"
import { useAuth } from "@/contexts/AuthContext"
import { zonesService } from "@/lib/services/zones"
import { documentsService } from "@/lib/services/documents"
import { Zone } from "@/types/database"
import DeleteZoneModal from "@/components/zone/delete-zone-modal"
import HomeView from "@/components/dashboard/home-view"
import SettingsView from "@/components/dashboard/settings-view"
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Menu } from "lucide-react"

interface ZoneWithStats extends Zone {
  documentCount: number
  lastUpdated: string
}

export default function Dashboard() {
  const [activeSection, setActiveSection] = useState("home")
  const [searchQuery, setSearchQuery] = useState("")
  const [zones, setZones] = useState<ZoneWithStats[]>([])
  const [loading, setLoading] = useState(true)
  const [deletingZone, setDeletingZone] = useState<Zone | null>(null)

  const { user, loading: authLoading } = useAuth()
  const router = useRouter()

  // Redirigir si no está autenticado
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login")
    }
  }, [user, authLoading, router])

  // Cargar zonas del usuario
  useEffect(() => {
    if (user) {
      loadZones()
    }
  }, [user])

  const loadZones = async () => {
    if (!user) return

    try {
      setLoading(true)
      const userZones = await zonesService.getUserZones(user.id)
      
      // Obtener estadísticas para cada zona
      const zonesWithStats = await Promise.all(
        userZones.map(async (zone) => {
          const documents = await documentsService.getZoneDocuments(zone.id)
          const lastDocument = documents[0]
          
          return {
            ...zone,
            documentCount: documents.length,
            lastUpdated: lastDocument 
              ? formatTimeAgo(new Date(lastDocument.created_at))
              : "Nunca"
          }
        })
      )

      setZones(zonesWithStats)
    } catch (error) {
      console.error("Error loading zones:", error)
    } finally {
      setLoading(false)
    }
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

  const handleZoneDeleted = (zone: Zone) => {
    setDeletingZone(zone)
  }

  const handleZoneDeletedConfirm = () => {
    if (deletingZone) {
      setZones(prev => prev.filter(zone => zone.id !== deletingZone.id))
      setDeletingZone(null)
    }
  }

  const handleZoneCreated = () => {
    loadZones()
  }

  const renderHomeView = () => (
    <HomeView
      zones={zones}
      loading={loading}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onZoneDeleted={handleZoneDeleted}
      onZoneCreated={handleZoneCreated}
    />
  )

  const renderSettingsView = () => (
    <SettingsView />
  )

  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const handleSectionChange = (section: string) => {
    setActiveSection(section)
    setIsSidebarOpen(false) // Cerrar sidebar móvil al seleccionar una sección
  }

  const renderContent = () => {
    switch (activeSection) {
      case "home":
        return renderHomeView()
      case "settings":
        return renderSettingsView()
      default:
        return renderHomeView()
    }
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar para desktop */}
      <div className="hidden md:block">
        <Sidebar activeSection={activeSection} onSectionChange={handleSectionChange} />
      </div>

      {/* Botón de menú para móvil */}
      <div className="md:hidden p-4">
        <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64">
            <SheetTitle className="sr-only">Menú de navegación</SheetTitle>
            <SheetDescription className="sr-only">
              Navegación principal de la aplicación
            </SheetDescription>
            <Sidebar activeSection={activeSection} onSectionChange={handleSectionChange} onMobileClose={() => setIsSidebarOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>

      <main className="flex-1 overflow-auto">
        <div className="p-8 max-w-7xl mx-auto">{renderContent()}</div>
      </main>
      
      {/* Modal para eliminar zona */}
      {deletingZone && (
        <DeleteZoneModal
          zone={deletingZone}
          open={!!deletingZone}
          onOpenChange={(open) => !open && setDeletingZone(null)}
          onZoneDeleted={handleZoneDeletedConfirm}
        />
      )}
    </div>
  )
}