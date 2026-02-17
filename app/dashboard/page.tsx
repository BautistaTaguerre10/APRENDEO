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

  const renderContent = () => {
    switch (activeSection) {
      case "home":
        return (
          <HomeView
            zones={zones}
            loading={loading}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onZoneDeleted={handleZoneDeleted}
            onZoneCreated={handleZoneCreated}
          />
        )
      case "settings":
        return <SettingsView />
      default:
        return (
          <HomeView
            zones={zones}
            loading={loading}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onZoneDeleted={handleZoneDeleted}
            onZoneCreated={handleZoneCreated}
          />
        )
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar activeSection={activeSection} onSectionChange={setActiveSection} />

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