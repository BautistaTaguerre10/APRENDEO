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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2 } from "lucide-react"
import { Zone } from "@/types/database"
import { zonesService } from "@/lib/services/zones"

interface EditZoneModalProps {
  zone: Zone
  open: boolean
  onOpenChange: (open: boolean) => void
  onZoneUpdated: (updatedZone: Zone) => void
}

export default function EditZoneModal({
  zone,
  open,
  onOpenChange,
  onZoneUpdated
}: EditZoneModalProps) {
  const [title, setTitle] = useState(zone.title)
  const [description, setDescription] = useState(zone.description || "")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!title.trim()) return

    try {
      setLoading(true)
      const updatedZone = await zonesService.updateZone(zone.id, {
        title: title.trim(),
        description: description.trim() || null
      })
      
      onZoneUpdated(updatedZone)
      onOpenChange(false)
    } catch (error) {
      console.error("Error updating zone:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setTitle(zone.title)
    setDescription(zone.description || "")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Editar Zona</DialogTitle>
          <DialogDescription>
            Modifica el nombre y descripción de tu zona de estudio.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Nombre de la zona</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Matemáticas, Historia, Programación..."
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Descripción (opcional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe brevemente el contenido de esta zona..."
              rows={3}
            />
          </div>
          
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading || !title.trim()}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Guardar cambios
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}