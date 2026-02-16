import { useState, ChangeEvent, DragEvent } from 'react'
import { Editor } from '@tiptap/react'
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'

import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TEXTOS } from './constants'

interface ImageDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editor: Editor | null
}

export default function ImageDialog({ open, onOpenChange, editor }: ImageDialogProps) {
  const [imageUrl, setImageUrl] = useState('')
  const [uploadTab, setUploadTab] = useState('url')

  const handleInsertImage = () => {
    if (imageUrl && editor) {
      editor.chain().focus().setImage({ src: imageUrl }).run()
      onOpenChange(false)
      setImageUrl('')
    }
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const url = event.target?.result as string
        setImageUrl(url)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const url = event.target?.result as string
        setImageUrl(url)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{TEXTOS.insertarImagen}</DialogTitle>
          <DialogDescription>{TEXTOS.descripcionInsertarImagen}</DialogDescription>
        </DialogHeader>

        <Tabs value={uploadTab} onValueChange={setUploadTab}>
          <TabsList>
            <TabsTrigger value="url">{TEXTOS.url}</TabsTrigger>
            <TabsTrigger value="upload">{TEXTOS.subir}</TabsTrigger>
          </TabsList>

          <TabsContent value="url">
            <div className="py-4">
              <p className="text-sm text-slate-500 mb-2">{TEXTOS.ingresarURL}</p>
              <Input 
                type="url" 
                placeholder={TEXTOS.urlCompleta}
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </div>
          </TabsContent>

          <TabsContent value="upload">
            <div 
              className="py-4 border-2 border-dashed border-slate-300 rounded-lg text-center cursor-pointer hover:border-slate-400 transition-colors"
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
            >
              <label htmlFor="file-upload" className="w-full h-full flex flex-col items-center justify-center p-6">
                <p className="text-sm text-slate-500">{TEXTOS.seleccionarArchivo}</p>
                <p className="text-xs text-slate-400 mt-1">{TEXTOS.formatosSoportados}</p>
              </label>
              <Input id="file-upload" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{TEXTOS.cancelar}</Button>
          <Button onClick={handleInsertImage}>{TEXTOS.insertar}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}