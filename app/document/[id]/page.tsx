"use client"
import { useEffect, useState, useCallback, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { documentsService } from "@/lib/services/documents"
import DocumentHeader from "@/components/document-header"
import PaginaDelDocumento from "@/components/PaginaDelDocumento"
import { Button } from "@/components/ui/button"
import { MessageCircle, BookmarkPlus, X } from "lucide-react"
import HintsPanel from "@/components/hints/hints-panel"
import ChatAyuda from "@/components/chat/ChatAyuda"
import { useAuth } from "@/contexts/AuthContext"
import { Document } from "@/types/database"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { generateHTML } from "@tiptap/core"
import StarterKit from "@tiptap/starter-kit"
import { Image } from "@tiptap/extension-image"
import TextAlign from "@tiptap/extension-text-align"
import { TextStyle } from "@tiptap/extension-text-style"
import { FontSize } from "@/components/rich-editor/font-size-extension"
import { ImageExtension } from "@/components/rich-editor/image-extension"

const AUTO_SAVE_DELAY = 1500

const tiptapExtensions = [
  StarterKit,
  Image,
  ImageExtension,
  TextAlign.configure({
    types: ["heading", "paragraph"],
  }),
  FontSize,
  TextStyle,
]

const normalizeContentToHtml = (value: any) => {
  if (typeof value === "string") return value
  if (value && typeof value === "object") {
    try {
      return generateHTML(value, tiptapExtensions)
    } catch {
      return ""
    }
  }
  return ""
}

export default function DocumentEditor() {
  const [document, setDocument] = useState<Document | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [hintsOpen, setHintsOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [content, setContent] = useState<any>("")
  const [mode, setMode] = useState<'edit' | 'read' | 'collab'>('edit')
  const autoSaveRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const documentId = params.id as string

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login")
    }
  }, [user, authLoading, router])

  const loadDocument = useCallback(async () => {
    if (!user || !documentId) {
      if (!authLoading) {
        router.push("/login")
      }
      return
    }
    try {
      setLoading(true)
      console.log("Fetching document with id:", documentId)
      const doc = await documentsService.getDocument(documentId)
      if (doc) {
        setDocument(doc)
        let safeContent: any = normalizeContentToHtml(doc.content)
        setContent(safeContent)
        setLastSaved(new Date(doc.created_at))
      } else {
        router.push("/dashboard")
      }
    } catch (error) {
      console.error("Error in loadDocument:", error)
      router.push("/dashboard")
    } finally {
      setLoading(false)
    }
  }, [user, documentId, router, authLoading])

  useEffect(() => {
    loadDocument()
  }, [loadDocument])

  useEffect(() => {
    return () => {
      if (autoSaveRef.current) {
        clearTimeout(autoSaveRef.current)
        autoSaveRef.current = null
      }
    }
  }, [])

  const handleTitleChange = async (newTitle: string) => {
    if (!document || !document.id) return
    try {
      setSaving(true)
      const updatedDoc = await documentsService.updateDocument(document.id, { title: newTitle })
      setDocument(updatedDoc)
      setLastSaved(new Date())
    } catch (error) { } finally {
      setSaving(false)
    }
  }

  const handleInsertToEditor = (text: string) => {
    // Si el texto ya contiene etiquetas HTML, lo insertamos tal cual
    const hasHtmlTags = /<h[1-6]>|<strong>|<b>|<em>|<ul>|<ol>|<li>|<p>|<br\s*\/\?\s*>/i.test(text);
    let htmlContent = text;
    if (!hasHtmlTags) {
      // Convertir títulos numerados como '1. **Descentralización**:' en encabezados grandes
      htmlContent = text
        .replace(/^(\d+)\. \*\*([^*]+)\*\*:?$/gm, '<h2>$2</h2>')
        .replace(/^# (.*)$/gm, '<h1>$1</h1>')
        .replace(/^## (.*)$/gm, '<h2>$1</h2>')
        .replace(/^### (.*)$/gm, '<h3>$1</h3>')
        .replace(/\*\*([^*]+)\*\*/gm, '<strong>$1</strong>')
        .replace(/^\* ([^\n]+)/gm, '<ul><li>$1</li></ul>')
        .replace(/\n/g, '<br />');
    }
    const baseContent = normalizeContentToHtml(content)
    setContent(baseContent + htmlContent)
  }

  const handleContentChange = (newContent: any) => {
    setContent(newContent)
    if (document?.id && newContent) {
      if (autoSaveRef.current) {
        clearTimeout(autoSaveRef.current)
      }
      autoSaveRef.current = setTimeout(async () => {
        try {
          setSaving(true)
          await documentsService.updateDocument(document.id, { content: newContent })
          setLastSaved(new Date())
        } catch (error) { } finally {
          setSaving(false)
        }
      }, AUTO_SAVE_DELAY)
    }
  }

  const handleBack = () => {
    if (document?.zone_id) {
      router.push(`/zone/${document.zone_id}`)
    } else {
      router.push("/dashboard")
    }
  }

  const openHintsModal = () => setHintsOpen(true)
  const openChatModal = () => setChatOpen(true)

  const handleTogglePublic = async (isPublic: boolean) => {
    if (!document) return;
    setSaving(true);
    try {
      const updatedDoc = await documentsService.updateDocument(document.id, { public: isPublic });
      setDocument(updatedDoc);
      setLastSaved(new Date());
    } catch (error) {
      // Optionally handle error
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Cargando...</div>
  }
  if (!user) {
    return <div className="flex items-center justify-center h-screen">Debes iniciar sesión para ver este documento</div>
  }
  if (!document) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-slate-900 mb-2">Documento no encontrado</h1>
          <p className="text-slate-600 mb-4">El documento que buscas no existe o no tienes acceso a él.</p>
          <Button onClick={() => router.push("/dashboard")}>Volver al Dashboard</Button>
        </div>
      </div>
    )
  }

  // Mostrar solo si el documento es público o el usuario es el autor
  const isOwner = user && document && user.id === document.user_id;
  const isPublic = document && document.public;
  if (!isOwner && !isPublic) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-slate-900 mb-2">Documento privado</h1>
          <p className="text-slate-600 mb-4">Este documento no es público. Solicita acceso al autor.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[100dvh] flex flex-col bg-white overflow-hidden">
      {/* Mostrar link público solo si es público */}

      <DocumentHeader
        documentTitle={document.title}
        onTitleChange={handleTitleChange}
        onBack={handleBack}
        lastSaved={lastSaved}
        saving={saving}
        document={document}
        mode={mode}
        setMode={setMode}
        onTogglePublic={handleTogglePublic}
        showModeToggle={false}
      >
        <Button
          variant="ghost"
          size="sm"
          onClick={openHintsModal}
          className="h-8 px-2 md:px-3 gap-2 hover:bg-slate-100"
          title="Pistas y Recursos"
        >
          <BookmarkPlus className="h-4 w-4 text-slate-600" />
          <span className="hidden lg:inline text-slate-600 text-sm">Pistas</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={openChatModal}
          className="h-8 px-2 md:px-3 gap-2 hover:bg-blue-50"
          title="Asistente IA"
        >
          <MessageCircle className="h-4 w-4 text-blue-600" />
          <span className="hidden lg:inline text-blue-600 text-sm font-medium">Chat IA</span>
        </Button>
      </DocumentHeader>
      <div className="flex-1 flex w-full min-h-0 overflow-hidden">
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {(isPublic || isOwner) && (
            <PaginaDelDocumento
              content={content}
              onChange={handleContentChange}
              documentId={document.id}
              documentTitle={document.title}
              onTitleChange={handleTitleChange}
              lastSaved={lastSaved}
              saving={saving}
              document={document}
              mode={mode}
              setMode={setMode}
            />
          )}
        </div>
      </div>

      {/* Modal Pistas */}
      <Dialog open={hintsOpen} onOpenChange={setHintsOpen}>
        <DialogContent className="w-full h-[100dvh] max-w-none rounded-none border-0 md:border md:rounded-lg md:max-w-4xl md:h-[85vh] bg-background p-0 gap-0 overflow-hidden shadow-none md:shadow-lg">
          <div className="flex-none px-4 py-3 border-b md:p-6 md:pb-2 bg-background flex items-center justify-between sticky top-0 z-10">
            <div>
              <DialogTitle className="text-lg md:text-2xl font-bold flex items-center gap-2">
                <BookmarkPlus className="h-5 w-5 md:h-6 md:w-6 text-blue-600" />
                Pistas y Recursos
              </DialogTitle>
              <DialogDescription className="text-xs md:text-base text-slate-500">
                Gestiona tus enlaces, notas y recursos
              </DialogDescription>
            </div>
            <button
              onClick={() => setHintsOpen(false)}
              className="md:hidden w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-hidden p-0 bg-slate-50/50">
            {(isPublic || isOwner) && (
              <div className="h-full overflow-y-auto">
                <HintsPanel documentId={document.id} />
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal Chat */}
      <Dialog open={chatOpen} onOpenChange={setChatOpen}>
        <DialogContent className="w-full h-[100dvh] max-w-none rounded-none border-0 md:border md:rounded-lg md:max-w-4xl md:h-[85vh] bg-background p-0 gap-0 overflow-hidden shadow-none md:shadow-lg">
          <div className="flex-none px-4 py-3 border-b md:p-6 md:pb-2 bg-background flex items-center justify-between sticky top-0 z-10">
            <div>
              <DialogTitle className="text-lg md:text-2xl font-bold flex items-center gap-2">
                <MessageCircle className="h-5 w-5 md:h-6 md:w-6 text-blue-600" />
                Asistente IA
              </DialogTitle>
              <DialogDescription className="text-xs md:text-base text-slate-500">
                Chatea con tu documento
              </DialogDescription>
            </div>
            <button
              onClick={() => setChatOpen(false)}
              className="md:hidden w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-hidden p-0">
            {(isPublic || isOwner) && (
              <div className="h-full flex flex-col">
                <ChatAyuda
                  documentId={document.id}
                  documentContent={JSON.stringify(content)}
                  onInsertToEditor={handleInsertToEditor}
                />
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
