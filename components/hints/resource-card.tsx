import { useState } from 'react'
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Edit, Trash2, Link, Video, FileText, Bot, ExternalLink } from 'lucide-react'
import { Resource } from './types'
import { formatBotResponse } from '@/lib/utils'

interface ResourceCardProps {
  resource: Resource;
  onEdit: (resource: Resource) => void;
  onDelete: (id: string) => void;
}

const getTypeLabel = (type: string) => {
  const labels: { [key: string]: string } = {
    'ia': 'IA',
    'manual': 'Manual',
    'link': 'Web',
    'video': 'Video',
    'note': 'Nota',
    'ia_response': 'IA resp',
  };
  return labels[type] || 'sin tipo';
};

export default function ResourceCard({ resource, onEdit, onDelete }: ResourceCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [open, setOpen] = useState(false);

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDeleting(true);
    try {
      await onDelete(resource.id);
    } catch (error) {
      console.error("Error deleting resource:", error);
      setIsDeleting(false);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onEdit(resource);
  }

  const isYouTubeVideo = resource.type === 'video' && resource.content_or_url?.startsWith('http') && /youtube\.com|youtu\.be/.test(resource.content_or_url || '');
  const isLink = resource.type === 'link' && resource.content_or_url?.startsWith('http');

  const getYouTubeEmbedUrl = (url: string) => {
    try {
      const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/);
      if (ytMatch && ytMatch[1]) {
        return `https://www.youtube.com/embed/${ytMatch[1]}`;
      }
      // fallback: try to extract v param
      const urlObj = new URL(url);
      const v = urlObj.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
    } catch { }
    return '';
  };

  const CardContentComponent = (
    <div className="group relative bg-white border border-slate-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all duration-300 h-full flex flex-col gap-3">
      {/* Actions (Absolute Top Right) */}
      <div className="absolute top-3 right-3 flex gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <button
          onClick={handleEdit}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-blue-100 hover:text-blue-600 transition-colors"
          title="Editar"
        >
          <Edit className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className={`w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-red-100 hover:text-red-500 transition-colors ${isDeleting ? 'animate-pulse' : ''}`}
          title="Eliminar"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Header with Type Badge */}
      <div className="flex items-center gap-2 pr-16">
        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md ${resource.type === 'video' ? 'bg-red-50 text-red-600' :
          resource.type === 'link' ? 'bg-blue-50 text-blue-600' :
            resource.type === 'ia_response' ? 'bg-purple-50 text-purple-600' :
              'bg-amber-50 text-amber-600'
          }`}>
          {getTypeLabel(resource.type)}
        </span>
        <span className="text-[10px] text-slate-400 font-medium">
          {new Date(resource.created_at).toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'short'
          })}
        </span>
      </div>

      {/* Main Content */}
      <div className="space-y-1">
        <h3 className="font-semibold text-slate-800 leading-tight line-clamp-2">
          {resource.title}
        </h3>
        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
          {resource.content_or_url}
        </p>
      </div>
    </div>
  );

  if (isYouTubeVideo) {
    return (
      <>
        <div onClick={() => setOpen(true)} className="cursor-pointer h-full">
          {CardContentComponent}
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="w-full h-auto aspect-video max-w-4xl p-0 bg-black border-none shadow-2xl overflow-hidden rounded-xl">
            <DialogTitle className="sr-only">{resource.title}</DialogTitle>
            <iframe
              src={getYouTubeEmbedUrl(resource.content_or_url || '')}
              title={resource.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </DialogContent>
        </Dialog>
      </>
    );
  }

  if (isLink && resource.content_or_url) {
    return (
      <a href={resource.content_or_url} target="_blank" rel="noopener noreferrer" className="block h-full no-underline">
        {CardContentComponent}
      </a>
    )
  }

  const isNoteOrIA = resource.type === 'note' || resource.type === 'ia_response'
  if (isNoteOrIA) {
    return (
      <>
        <div onClick={() => setOpen(true)} className="cursor-pointer h-full">
          {CardContentComponent}
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="w-full h-[100dvh] max-w-none rounded-none border-0 p-0 bg-white md:h-auto md:max-h-[85vh] md:max-w-2xl md:rounded-2xl md:border shadow-xl flex flex-col overflow-hidden">
            <div className="flex-none px-4 py-3 md:px-6 md:py-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
              <div className="min-w-0 flex-1 pr-3">
                <DialogTitle className="text-base md:text-lg font-bold text-slate-800 leading-tight line-clamp-2">
                  {resource.title}
                </DialogTitle>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500">
                    {getTypeLabel(resource.type)}
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(resource.created_at).toLocaleDateString('es-ES', { dateStyle: 'long' })}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="w-8 h-8 shrink-0 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <span className="text-2xl leading-none">&times;</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-4 md:p-8">
              <div
                className="prose prose-sm md:prose-base prose-slate max-w-none prose-p:text-slate-600 prose-p:leading-relaxed prose-headings:text-slate-800 prose-a:text-blue-600 prose-a:underline prose-ul:pl-5 prose-ol:pl-5 prose-li:my-1 prose-pre:overflow-x-auto prose-img:rounded-lg break-words"
                style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}
                dangerouslySetInnerHTML={{ __html: formatBotResponse(resource.content_or_url || '') }}
              />
            </div>
          </DialogContent>
        </Dialog>
      </>
    )
  }

  return CardContentComponent;
}
