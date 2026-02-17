import dynamic from 'next/dynamic';
import { useState } from 'react';
import DocumentHeader from './document-header';

const RichEditor = dynamic(() => import('@/components/rich-editor').then(mod => mod.RichEditor), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex flex-col animate-pulse">
      {/* Toolbar skeleton */}
      <div className="flex items-center gap-1 px-3 py-2 border-b border-slate-200 bg-white">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="w-7 h-7 bg-slate-100 rounded" />
        ))}
      </div>
      {/* Content skeleton */}
      <div className="flex-1 px-6 py-8 space-y-3 max-w-3xl mx-auto w-full">
        <div className="h-6 w-2/3 bg-slate-200 rounded" />
        <div className="h-4 w-full bg-slate-100 rounded" />
        <div className="h-4 w-full bg-slate-100 rounded" />
        <div className="h-4 w-4/5 bg-slate-100 rounded" />
        <div className="h-4 w-0" />
        <div className="h-4 w-full bg-slate-100 rounded" />
        <div className="h-4 w-3/4 bg-slate-100 rounded" />
      </div>
    </div>
  ),
});

interface PaginaDelDocumentoProps {
  content: any;
  onChange: (newContent: any) => void;
  documentId?: string;
  documentTitle: string;
  onTitleChange: (title: string) => void;
  lastSaved?: Date | null;
  saving?: boolean;
  document?: any;
  mode: 'edit' | 'read' | 'collab';
  setMode: (mode: 'edit' | 'read' | 'collab') => void;
}

export default function PaginaDelDocumento({ content, onChange, documentTitle, onTitleChange, lastSaved, saving, document, mode, setMode }: PaginaDelDocumentoProps) {
  const handleExportPdf = async () => {
    const { exportHtmlToPdf } = await import('./rich-editor/export-pdf');
    const editorRoot = document.querySelector('.rich-editor .ProseMirror');
    if (editorRoot) {
      const clone = editorRoot.cloneNode(true);
      await exportHtmlToPdf(clone.outerHTML, `${documentTitle || 'documento'}.pdf`);
    }
  };
  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-slate-50/30">
      <div className="w-full h-full flex flex-col items-center">
        <RichEditor
          content={content}
          onChange={onChange}
          placeholder="Comienza a escribir aquí. Puedes usar la barra de herramientas para dar formato a tu texto."
          readOnly={mode !== 'edit'}
        />
      </div>
    </div>
  );
}