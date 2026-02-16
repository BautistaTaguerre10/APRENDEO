"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Resource } from "@/types/database"
import { resourceTypes, getTypeConfig, validateUrl, formatUrl } from "./resource-types"

interface ResourceFormProps {
  initialData?: {
    type: Resource['type']
    title: string
    content: string
  }
  onSubmit: (data: {
    type: Resource['type']
    title: string
    content: string
  }) => Promise<void>
  submitLabel: string
  loading: boolean
  error: string
  onCancel: () => void
}

export default function ResourceForm({
  initialData = { type: 'note', title: '', content: '' },
  onSubmit,
  submitLabel,
  loading,
  error,
  onCancel
}: ResourceFormProps) {
  const [type, setType] = useState<Resource['type']>(initialData.type)
  const [title, setTitle] = useState(initialData.title)
  const [content, setContent] = useState(initialData.content)
  
  // Actualizar los valores cuando cambien los datos iniciales
  useEffect(() => {
    setType(initialData.type)
    setTitle(initialData.title)
    setContent(initialData.content)
  }, [initialData])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    // Validar URL si es necesario
    if ((type === 'link' || type === 'video') && content.trim()) {
      const formattedUrl = formatUrl(content.trim())
      setContent(formattedUrl)
      
      if (!validateUrl(formattedUrl)) {
        // Aquí no manejamos el error directamente, lo delegamos al componente padre
        return
      }
    }

    await onSubmit({
      type,
      title: title.trim(),
      content: content.trim()
    })
  }

  const currentTypeConfig = getTypeConfig(type)

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Tipo de pista */}
      <div className="space-y-2">
        <Label>Tipo de pista</Label>
        <Select value={type} onValueChange={(value: Resource['type']) => setType(value)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {resourceTypes.map((typeConfig) => {
              const Icon = typeConfig.icon
              return (
                <SelectItem key={typeConfig.value} value={typeConfig.value}>
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4" />
                    {typeConfig.label}
                  </div>
                </SelectItem>
              )
            })}
          </SelectContent>
        </Select>
        
        {/* Badge del tipo seleccionado */}
        <div className="flex items-center gap-2">
          <Badge className={currentTypeConfig.color}>
            <currentTypeConfig.icon className="w-3 h-3 mr-1" />
            {currentTypeConfig.label}
          </Badge>
        </div>
      </div>

      {/* Título */}
      <div className="space-y-2">
        <Label htmlFor="title">Título *</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Título de la pista..."
          required
        />
      </div>

      {/* Contenido/URL */}
      <div className="space-y-2">
        <Label htmlFor="content">
          {type === 'link' ? 'URL' : type === 'video' ? 'URL del video' : 'Contenido'}
        </Label>
        {type === 'note' || type === 'ia_response' ? (
          <Textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              type === 'note' 
                ? "Escribe tu nota aquí..." 
                : "Respuesta de la IA..."
            }
            rows={4}
          />
        ) : (
          <Input
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              type === 'link' 
                ? "https://ejemplo.com" 
                : "https://youtube.com/watch?v=..."
            }
            type="url"
          />
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      <div className="flex justify-end gap-2">
        <Button 
          type="button" 
          variant="outline" 
          onClick={onCancel}
        >
          {loading ? "Cancelar Operación" : "Cancelar"}
        </Button>
        <Button type="submit" disabled={!title.trim() || loading}>
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Procesando...
            </>
          ) : (
            submitLabel
          )}
        </Button>
      </div>
    </form>
  )
}