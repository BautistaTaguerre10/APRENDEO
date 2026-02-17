"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Edit3,
  Eye,
  Users,
  Share2,
  Globe,
  Sparkles,
  Download,
  MoreHorizontal,
  ArrowLeft,
  Save,
  Clock,
  Loader2,
} from "lucide-react"

import { Document } from "@/types/database"

import { ClipboardCheck } from "lucide-react"

interface DocumentHeaderProps {
  documentTitle: string
  onTitleChange: (title: string) => void
  onBack: () => void
  lastSaved?: Date | null
  saving?: boolean
  document?: Document
  mode: 'edit' | 'read' | 'collab'
  setMode: (mode: 'edit' | 'read' | 'collab') => void
  onTogglePublic?: (isPublic: boolean) => void
  showModeToggle?: boolean
  children?: React.ReactNode
}

export default function DocumentHeader({
  documentTitle,
  onTitleChange,
  onBack,
  lastSaved,
  saving = false,
  document,
  mode,
  setMode,
  onTogglePublic,
  showModeToggle = true,
  children
}: DocumentHeaderProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(documentTitle)
  const [showShare, setShowShare] = useState(false)
  const [copied, setCopied] = useState(false)

  const formatTimeAgo = (date: Date): string => {
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))

    if (diffInMinutes < 1) return "ahora mismo"
    if (diffInMinutes < 60) return `hace ${diffInMinutes} min`

    const diffInHours = Math.floor(diffInMinutes / 60)
    if (diffInHours < 24) return `hace ${diffInHours} horas`

    const diffInDays = Math.floor(diffInHours / 24)
    if (diffInDays === 1) return "ayer"
    if (diffInDays < 7) return `hace ${diffInDays} días`

    return date.toLocaleDateString("es-ES")
  }

  const handleTitleSave = () => {
    onTitleChange(title)
    setIsEditing(false)
  }

  const modeConfig: Record<string, { icon: any; label: string; color: string }> = {
    edit: { icon: Edit3, label: "Edición", color: "bg-green-100 text-green-800" },
    read: { icon: Eye, label: "Lectura", color: "bg-blue-100 text-blue-800" },
    collab: { icon: Users, label: "Colaboración", color: "bg-purple-100 text-purple-800" },
  }

  const currentMode = modeConfig[mode]

  // Generar link público
  const publicUrl = typeof window !== "undefined" && document?.id ? `${window.location.origin}/document/${document.id}` : ""

  const handleCopy = () => {
    if (publicUrl) {
      navigator.clipboard.writeText(publicUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }
  }

  const [isPublic, setIsPublic] = useState(document?.public ?? false)

  const handleTogglePublic = async () => {
    if (!document) return;
    const newValue = !isPublic;
    setIsPublic(newValue);
    if (onTogglePublic) {
      await onTogglePublic(newValue);
    }
  };

  return (
    <div className="bg-white border-b border-slate-200 px-3 md:px-6 py-2 md:py-3">
      {/* Main Row */}
      <div className="flex items-center justify-between gap-2">
        {/* Left: Back + Title */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Button variant="ghost" size="sm" onClick={onBack} className="h-8 w-8 p-0 hover:bg-slate-100 shrink-0">
            <ArrowLeft className="w-4 h-4" />
          </Button>

          <div className="min-w-0 flex-1">
            {isEditing ? (
              <div className="flex items-center gap-1.5">
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleTitleSave()}
                  onBlur={handleTitleSave}
                  className="h-8 text-sm md:text-lg font-semibold border-slate-300 focus:border-purple-500 min-w-0"
                  autoFocus
                />
                <Button size="sm" onClick={handleTitleSave} className="h-8 w-8 p-0 bg-purple-600 hover:bg-purple-700 shrink-0">
                  <Save className="w-3 h-3" />
                </Button>
              </div>
            ) : (
              <h1
                className="text-sm md:text-lg font-semibold text-slate-900 cursor-pointer hover:text-slate-700 truncate"
                onClick={() => setIsEditing(true)}
                title={title}
              >
                {title}
              </h1>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1 shrink-0">
          {/* Save status indicator */}
          <div className="flex items-center gap-1 text-xs text-slate-500 mr-1">
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-500" />
            ) : lastSaved ? (
              <div className="hidden md:flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span className="text-xs">Guardado {formatTimeAgo(lastSaved)}</span>
              </div>
            ) : null}
          </div>

          {/* Children (Pistas, Chat IA) */}
          {children && (
            <div className="flex items-center gap-0.5">
              {children}
            </div>
          )}

          {/* Share */}
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 hover:bg-slate-100"
            title="Copiar enlace"
            onClick={handleCopy}
          >
            {copied ? <ClipboardCheck className="w-4 h-4 text-green-600" /> : <Share2 className="w-4 h-4 text-slate-500" />}
          </Button>

          {/* Public/Private */}
          <Button
            variant={isPublic ? "secondary" : "ghost"}
            size="sm"
            className={`h-8 w-8 p-0 md:w-auto md:px-2 hover:bg-slate-100 ${isPublic ? "text-blue-600" : "text-slate-500"}`}
            title={isPublic ? "Público (clic para privado)" : "Privado (clic para público)"}
            onClick={handleTogglePublic}
          >
            <Globe className="w-4 h-4" />
            <span className="hidden md:inline ml-1 text-xs">{isPublic ? "Público" : "Privado"}</span>
          </Button>
        </div>
      </div>
    </div>
  )
}
