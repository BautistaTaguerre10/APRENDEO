import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Save, X } from 'lucide-react'
import { Resource } from './types'

interface ResourceFormProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: { title: string; content_or_url: string; type: Resource['type'] }) => Promise<boolean>
  editingResource?: Resource | null
  isLoading?: boolean
}

const resourceTypes = [
  { value: 'note', label: '📝 Nota' },
  { value: 'link', label: '🔗 Enlace' },
  { value: 'video', label: '🎥 Video' },
  { value: 'ia_response', label: '🤖 IA' }
]

export function ResourceForm({
  isOpen,
  onClose,
  onSave,
  editingResource,
  isLoading = false
}: ResourceFormProps) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [type, setType] = useState<Resource['type']>('note')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (isOpen) {
      if (editingResource) {
        setTitle(editingResource.title || '')
        setContent(editingResource.content_or_url || '')
        setType(editingResource.type || 'note')
      } else {
        setTitle('')
        setContent('')
        setType('note')
      }
    }
  }, [isOpen, editingResource])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const titleStr = String(title || '').trim()
    const contentStr = String(content || '').trim()
    if (!titleStr) {
      alert('El título es requerido')
      return
    }
    if (!contentStr) {
      alert('El contenido es requerido')
      return
    }
    setIsSaving(true)
    try {
      const success = await onSave({
        title: titleStr,
        content_or_url: contentStr,
        type: type
      })
      if (success) {
        onClose()
      }
    } catch (error) {
      alert('Error al guardar la pista. Por favor, intenta de nuevo.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleClose = () => {
    if (!isSaving) {
      onClose()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-full h-full sm:h-auto sm:max-w-lg p-0 gap-0 bg-white sm:rounded-2xl border-none sm:border shadow-xl overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <DialogTitle className="text-lg font-bold text-slate-800">
              {editingResource ? 'Editar Pista' : 'Nueva Pista'}
            </DialogTitle>
            <p className="text-xs text-slate-500 mt-0.5">Organiza tus recursos de aprendizaje</p>
          </div>
          <button
            onClick={handleClose}
            disabled={isSaving}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-200/50 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-5 bg-white">
          <div className="space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500 ml-1">Tipo de recurso</Label>
            <Select value={type} onValueChange={(v) => setType(v as Resource['type'])}>
              <SelectTrigger className="h-11 bg-slate-50 border-slate-200 focus:ring-2 focus:ring-blue-500/20 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {resourceTypes.map((resourceType) => (
                  <SelectItem key={resourceType.value} value={resourceType.value}>
                    {resourceType.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title" className="text-xs font-semibold uppercase tracking-wider text-slate-500 ml-1">Título</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Tutorial de React Hooks"
              disabled={isSaving}
              className="h-11 bg-slate-50 border-slate-200 focus:ring-2 focus:ring-blue-500/20 rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="content" className="text-xs font-semibold uppercase tracking-wider text-slate-500 ml-1">
              {type === 'link' ? 'URL del enlace' : type === 'video' ? 'URL del video (YouTube)' : 'Contenido de la nota'}
            </Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={type === 'link' ? 'https://...' : type === 'video' ? 'https://youtube.com/...' : 'Escribe aquí tu nota...'}
              rows={6}
              disabled={isSaving}
              className="bg-slate-50 border-slate-200 focus:ring-2 focus:ring-blue-500/20 rounded-xl resize-none p-3"
            />
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={handleClose}
            disabled={isSaving || isLoading}
            className="flex-1 rounded-xl h-11 text-slate-600 hover:bg-slate-200/50 hover:text-slate-800"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            onClick={handleSubmit}
            disabled={isSaving || isLoading || !title.trim() || !content.trim()}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-11 shadow-lg shadow-blue-200 disabled:opacity-50"
          >
            {isSaving || isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Guardando...</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Save className="h-4 w-4" />
                <span>{editingResource ? 'Guardar Cambios' : 'Crear Pista'}</span>
              </div>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
