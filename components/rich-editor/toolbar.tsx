import { Heading1, Heading2, Bold, Italic, Strikethrough, List, ListOrdered, AlignLeft, AlignCenter, AlignRight, ImageIcon, Quote, Code2, Minus, Undo2, Redo2 } from "lucide-react";
import { Button } from "../ui/button";
import { Download } from "lucide-react";
import { exportHtmlToPdf } from "./export-pdf";

interface ToolbarProps {
  editor: any;
  readOnly?: boolean;
}

interface ToolbarButton {
  icon: any;
  onClick: () => void;
  isActive: any;
}

export function Toolbar({ editor, readOnly = false }: ToolbarProps) {
  if (!editor) {
    return null;
  }

  const toolbarGroups: ToolbarButton[][] = [
    // Headings
    [
      {
        icon: Heading1,
        onClick: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
        isActive: editor.isActive('heading', { level: 1 }),
      },
      {
        icon: Heading2,
        onClick: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
        isActive: editor.isActive('heading', { level: 2 }),
      },
    ],
    // Text formatting
    [
      {
        icon: Bold,
        onClick: () => editor.chain().focus().toggleBold().run(),
        isActive: editor.isActive('bold'),
      },
      {
        icon: Italic,
        onClick: () => editor.chain().focus().toggleItalic().run(),
        isActive: editor.isActive('italic'),
      },
      {
        icon: Strikethrough,
        onClick: () => editor.chain().focus().toggleStrike().run(),
        isActive: editor.isActive('strike'),
      },
    ],
    // Lists
    [
      {
        icon: List,
        onClick: () => editor.chain().focus().toggleBulletList().run(),
        isActive: editor.isActive('bulletList'),
      },
      {
        icon: ListOrdered,
        onClick: () => editor.chain().focus().toggleOrderedList().run(),
        isActive: editor.isActive('orderedList'),
      },
    ],
    // Alignment
    [
      {
        icon: AlignLeft,
        onClick: () => editor.chain().focus().setTextAlign('left').run(),
        isActive: editor.isActive({ textAlign: 'left' }),
      },
      {
        icon: AlignCenter,
        onClick: () => editor.chain().focus().setTextAlign('center').run(),
        isActive: editor.isActive({ textAlign: 'center' }),
      },
      {
        icon: AlignRight,
        onClick: () => editor.chain().focus().setTextAlign('right').run(),
        isActive: editor.isActive({ textAlign: 'right' }),
      },
    ],
    // Blocks / elements
    [
      {
        icon: Quote,
        onClick: () => editor.chain().focus().toggleBlockquote().run(),
        isActive: editor.isActive('blockquote'),
      },
      {
        icon: Code2,
        onClick: () => editor.chain().focus().toggleCodeBlock().run(),
        isActive: editor.isActive('codeBlock'),
      },
      {
        icon: Minus,
        onClick: () => editor.chain().focus().setHorizontalRule().run(),
        isActive: () => false,
      },
    ],
    // Media
    [
      {
        icon: ImageIcon,
        onClick: () => {
          const url = window.prompt('URL de la imagen');
          if (url) {
            editor.chain().focus().setImage({ src: url }).run();
          }
        },
        isActive: editor.isActive('image'),
      }
    ],
  ];

  const toolbarButtons = toolbarGroups.map((group, groupIndex) => {
    const buttons = group.map((button, buttonIndex) => {
      const IconComponent = button.icon;
      return (
        <Button
          key={`${groupIndex}-${buttonIndex}`}
          variant={button.isActive ? 'secondary' : 'ghost'}
          size="icon"
          onClick={button.onClick}
          disabled={readOnly}
          className="h-8 w-8 p-1 shrink-0"
          title={IconComponent.name}
        >
          <IconComponent className="h-4 w-4" />
        </Button>
      );
    });
    return (
      <div key={groupIndex} className="flex items-center gap-0.5">
        {buttons}
        {groupIndex < toolbarGroups.length - 1 && (
          <div className="mx-1.5 h-5 w-px bg-border shrink-0" />
        )}
      </div>
    );
  });

  const handlePdfDownload = async () => {
    if (!editor) return;
    const html = editor.getHTML();
    await exportHtmlToPdf(html, "documento.pdf");
  };

  return (
    <div className="overflow-x-auto no-scrollbar -mx-2 px-2">
      <div className="flex items-center gap-1 min-w-max">
        {toolbarButtons}
        <div className="mx-1.5 h-5 w-px bg-border shrink-0" />
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 p-1 shrink-0"
            title="Deshacer"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={readOnly}
          >
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 p-1 shrink-0"
            title="Rehacer"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={readOnly}
          >
            <Redo2 className="h-4 w-4" />
          </Button>
        </div>
        <div className="mx-1.5 h-5 w-px bg-border shrink-0" />
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 p-1 shrink-0"
          title="Descargar PDF limpio"
          onClick={handlePdfDownload}
          disabled={readOnly}
        >
          <Download className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
