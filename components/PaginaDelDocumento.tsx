import dynamic from 'next/dynamic';
import { useState } from 'react';
import DocumentHeader from './document-header';

const RichEditor = dynamic(() => import('@/components/rich-editor').then(mod => mod.RichEditor), {
  ssr: false,
  loading: () => <p>Loading editor...</p>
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