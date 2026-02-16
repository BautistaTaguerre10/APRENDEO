"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

import { FileText, Calendar, Trash2 } from "lucide-react"
import { Zone } from "@/types/database"

interface ZoneWithStats extends Zone {
  documentCount: number
  lastUpdated: string
}

interface ZoneCardProps {
  zone: ZoneWithStats
  index: number
  onDelete: (zone: Zone) => void
}

export default function ZoneCard({ zone, index, onDelete }: ZoneCardProps) {
  const router = useRouter()

  const getZoneColor = (index: number): string => {
    const colors = [
      "bg-blue-100 text-blue-800",
      "bg-green-100 text-green-800", 
      "bg-purple-100 text-purple-800",
      "bg-orange-100 text-orange-800",
      "bg-pink-100 text-pink-800",
      "bg-indigo-100 text-indigo-800",
      "bg-yellow-100 text-yellow-800",
      "bg-red-100 text-red-800"
    ]
    return colors[index % colors.length]
  }

  return (
    <Card
      className="hover:shadow-md transition-all duration-200 cursor-pointer border-slate-200 hover:border-slate-300 group"
      onClick={() => router.push(`/zone/${zone.id}`)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <Badge className={getZoneColor(index)}>{zone.title}</Badge>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-red-600 hover:text-red-700"
              onClick={(e) => {
                e.stopPropagation()
                onDelete(zone)
              }}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <CardTitle className="text-lg font-semibold">{zone.title}</CardTitle>
        <CardDescription className="text-slate-600">
          {zone.description || "Sin descripción"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between text-sm text-slate-600">
          <div className="flex items-center gap-1">
            <FileText className="w-4 h-4" />
            <span>{zone.documentCount} documentos</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span>{zone.lastUpdated}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}