"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Loader2 } from "lucide-react"
import { zonesService } from "@/lib/services/zones"
import { useAuth } from "@/contexts/AuthContext"

interface CreateZoneModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onZoneCreated: () => void
}

export default function CreateZoneModal({ open, onOpenChange, onZoneCreated }: CreateZoneModalProps) {
  const [newZoneTitle, setNewZoneTitle] = useState("")
  const [newZoneDescription, setNewZoneDescription] = useState("")
  const [creatingZone, setCreatingZone] = useState(false)
  const { user } = useAuth()

  const handleCreateZone = async () => {
    if (!user || !newZoneTitle.trim()) return

    try {
      setCreatingZone(true)
      await zonesService.createZone({
        user_id: user.id,
        title: newZoneTitle.trim(),
        description: newZoneDescription.trim() || null
      })
      
      setNewZoneTitle("")
      setNewZoneDescription("")
      onOpenChange(false)
      onZoneCreated()
    } catch (error) {
      console.error("Error creating zone:", error)
    } finally {
      setCreatingZone(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md mx-4">
        <CardHeader>
          <CardTitle>Crear Nueva Zona</CardTitle>
          <CardDescription>
            Crea una nueva zona de estudio para organizar tus documentos
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700">Título</label>
            <Input
              placeholder="Ej: Matemáticas, Programación..."
              value={newZoneTitle}
              onChange={(e) => setNewZoneTitle(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Descripción (opcional)</label>
            <Input
              placeholder="Describe el tema de esta zona"
              value={newZoneDescription}
              onChange={(e) => setNewZoneDescription(e.target.value)}
              className="mt-1"
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={creatingZone}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleCreateZone}
              disabled={creatingZone || !newZoneTitle.trim()}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {creatingZone ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creando...
                </>
              ) : (
                "Crear Zona"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}