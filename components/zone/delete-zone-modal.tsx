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
import { Loader2, AlertTriangle } from "lucide-react"
import { Zone } from "@/types/database"
import { zonesService } from "@/lib/services/zones"

interface DeleteZoneModalProps {
  zone: Zone
  open: boolean
  onOpenChange: (open: boolean) => void
  onZoneDeleted: () => void
}

export default function DeleteZoneModal({
  zone,
  open,
  onOpenChange,
  onZoneDeleted
}: DeleteZoneModalProps) {
  const [loading, setLoading] = useState(false)

  const handleDelete = async () => {
    try {
      setLoading(true)
      await zonesService.deleteZone(zone.id)
      onZoneDeleted()
      onOpenChange(false)
    } catch (error) {
      console.error("Error deleting zone:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <DialogTitle className="text-left">Eliminar Zona</DialogTitle>
              <DialogDescription className="text-left">
                Esta acción no se puede deshacer.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        
        <div className="py-4">
          <p className="text-sm text-slate-600">
            ¿Estás seguro de que quieres eliminar la zona <strong>"{zone.title}"</strong>?
          </p>
          <p className="text-sm text-slate-600 mt-2">
            Todos los documentos y recursos asociados a esta zona también serán eliminados permanentemente.
          </p>
        </div>
        
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button 
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Eliminar zona
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}