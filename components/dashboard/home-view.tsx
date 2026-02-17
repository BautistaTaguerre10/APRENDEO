"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search, Loader2 } from "lucide-react"
import { Zone } from "@/types/database"
import ZoneCard from "./zone-card"
import CreateZoneModal from "./create-zone-modal"

interface ZoneWithStats extends Zone {
  documentCount: number
  lastUpdated: string
}

interface HomeViewProps {
  zones: ZoneWithStats[]
  loading: boolean
  searchQuery: string
  onSearchChange: (query: string) => void
  onZoneDeleted: (zone: Zone) => void
  onZoneCreated: () => void
}

export default function HomeView({
  zones,
  loading,
  searchQuery,
  onSearchChange,
  onZoneDeleted,
  onZoneCreated
}: HomeViewProps) {
  const [showCreateZone, setShowCreateZone] = useState(false)

  // Filtrar zonas basado en la búsqueda
  const filteredZones = zones.filter(
    (zone) =>
      zone.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (zone.description && zone.description.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  const handleCreateZone = () => {
    onZoneCreated()
  }

  return (
    <div className="space-y-8 p-4 md:p-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Mis Zonas de Estudio</h1>
          <p className="text-muted-foreground mt-1">Organiza tu conocimiento por temas</p>
        </div>
        <Button
          onClick={() => setShowCreateZone(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white w-full md:w-auto"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nueva Zona
        </Button>
      </div>

      {/* Search Bar */}
      <div className="relative w-full md:max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar zonas..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 h-10 bg-background border-input focus:border-purple-500 focus:ring-blue-500 w-full"
        />
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
          <span className="ml-2 text-muted-foreground">Cargando zonas...</span>
        </div>
      )}

      {/* Zones Grid */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredZones.length > 0 ? (
            filteredZones.map((zone, index) => (
              <ZoneCard
                key={zone.id}
                zone={zone}
                index={index}
                onDelete={onZoneDeleted}
              />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">
                {searchQuery ? "No se encontraron zonas" : "No tienes zonas creadas"}
              </h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery
                  ? `No hay zonas que coincidan con "${searchQuery}"`
                  : "Crea tu primera zona de estudio para comenzar"
                }
              </p>
              {!searchQuery && (
                <Button
                  onClick={() => setShowCreateZone(true)}
                  className="bg-purple-600 hover:bg-purple-700 text-white w-full md:w-auto"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Crear tu primera zona
                </Button>
              )}
            </div>
          )}
        </div>
      )}



      {/* Create Zone Modal */}
      <CreateZoneModal
        open={showCreateZone}
        onOpenChange={setShowCreateZone}
        onZoneCreated={handleCreateZone}
      />
    </div>
  )
}