// Definición de tipos de recursos y sus configuraciones visuales
import { Link, Video, FileText, Bot } from "lucide-react"
import { Resource } from "@/types/database"

export const resourceTypes = [
  { value: 'note', label: 'Nota', icon: FileText, color: 'bg-purple-100 text-purple-800' },
  { value: 'link', label: 'Enlace', icon: Link, color: 'bg-blue-100 text-blue-800' },
  { value: 'video', label: 'Video', icon: Video, color: 'bg-red-100 text-red-800' },
  { value: 'ia_response', label: 'Respuesta IA', icon: Bot, color: 'bg-green-100 text-green-800' },
]

export const getTypeConfig = (type: Resource['type']) => {
  return resourceTypes.find(t => t.value === type) || resourceTypes[0]
}

export const validateUrl = (url: string) => {
  try {
    const urlObj = new URL(url)
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:'
  } catch {
    try {
      new URL('https://' + url)
      return true
    } catch {
      return false
    }
  }
}

export const formatUrl = (url: string) => {
  if (!url.trim()) return url
  
  // Si no tiene protocolo, agregar https://
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return 'https://' + url
  }
  
  return url
}