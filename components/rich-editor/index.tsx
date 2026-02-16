'use client';
import { useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Toolbar } from './toolbar';
import { Image } from '@tiptap/extension-image';
import { ImageExtension } from './image-extension';
import TextAlign from '@tiptap/extension-text-align';
import { FontSize } from './font-size-extension';
// import TextStyle from '@tiptap/extension-text-style';
import { TextStyle } from '@tiptap/extension-text-style';
import Placeholder from '@tiptap/extension-placeholder';
import './styles.css';

interface RichEditorProps {
  content?: string | Record<string, any>;
  onChange?: (content: string) => void;
  placeholder?: string;
  readOnly?: boolean;
}

export function RichEditor({
  content = '',
  onChange,
  placeholder = 'Comienza a escribir aquí...',
  readOnly = false,
}: RichEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
      ImageExtension,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      FontSize,
      TextStyle,
      Placeholder.configure({
        placeholder,
        includeChildren: true,
        showOnlyWhenEditable: true,
      }),
    ],
    // TipTap acepta HTML string o JSON como contenido inicial
    content,
    editable: !readOnly,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      onChange?.(html);
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm md:prose-base max-w-none focus:outline-none min-h-[200px] md:min-h-[500px]',
      },
    },
    immediatelyRender: false,
  });

  // Sincroniza el contenido externo con el editor si cambia el prop content
  useEffect(() => {
    if (!editor) return;
    if (typeof content === 'string') {
      if (content !== editor.getHTML()) {
        editor.commands.setContent(content || '');
      }
    } else if (content && typeof content === 'object') {
      // Establecer contenido TipTap JSON directamente
      editor.commands.setContent(content as any);
    } else {
      editor.commands.clearContent();
    }
  }, [content, editor]);

  if (!editor) {
    return null;
  }

  return (
    <div className="rich-editor w-full flex flex-col items-center h-full">
      {(!readOnly && (
        <div className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-sm border-b border-slate-200 py-1.5 md:py-2 flex justify-center shadow-sm shrink-0">
          <Toolbar editor={editor} readOnly={readOnly} />
        </div>
      )) || null}

      <div className="w-full md:max-w-[210mm] flex-1 mt-0 md:mt-6 mb-0 md:mb-8 px-0 sm:px-4 md:px-0">
        <div className="w-full bg-white shadow-none md:shadow-lg rounded-none md:rounded-xl min-h-full md:min-h-[297mm] px-4 py-4 sm:p-6 md:p-12 print:shadow-none print:p-0 border-0 md:border border-slate-200/50">
          <EditorContent editor={editor} style={readOnly ? { pointerEvents: 'none', opacity: 0.85 } : {}} />
        </div>
      </div>
    </div>
  );
}
