import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

type RichTextEditorProps = {
  value: string
  onChange: (html: string) => void
  id?: string
}

export default function RichTextEditor({ value, onChange, id }: RichTextEditorProps) {
  // The last HTML we sent out, so we can tell our own typing apart from new content loaded by the form
  const lastEmitted = useRef(value)

  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false } })],
    content: value,
    immediatelyRender: true,
    editorProps: {
      attributes: {
        ...(id && { id }),
        class: 'prose prose-sm max-w-none min-h-60 px-4 py-3 focus:outline-none',
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.isEmpty ? '' : editor.getHTML()
      lastEmitted.current = html
      onChange(html)
    },
  })

  // When the form loads saved content (editing an existing page), put it into the editor.
  // Skip values that came from our own onUpdate, or typing would get overwritten.
  useEffect(() => {
    if (editor && value !== lastEmitted.current) {
      lastEmitted.current = value
      editor.commands.setContent(value, { emitUpdate: false })
    }
  }, [editor, value])

  return (
    <div className="rounded-md border focus-within:ring-2 focus-within:ring-ring/50">
      {editor && <Toolbar editor={editor} />}
      <EditorContent editor={editor} />
    </div>
  )
}

function Toolbar({ editor }: { editor: Editor }) {
  // Re-render the toolbar only when these values change (TipTap 3 style)
  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor.isActive('bold'),
      italic: editor.isActive('italic'),
      h2: editor.isActive('heading', { level: 2 }),
      h3: editor.isActive('heading', { level: 3 }),
      bulletList: editor.isActive('bulletList'),
      orderedList: editor.isActive('orderedList'),
      blockquote: editor.isActive('blockquote'),
      link: editor.isActive('link'),
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  })

  const setLink = () => {
    const previous = editor.getAttributes('link').href as string | undefined
    const url = window.prompt('Link URL (leave empty to remove)', previous ?? 'https://')
    if (url === null) return
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
    }
  }

  const buttons = [
    { label: 'B', title: 'Bold', active: state.bold, onClick: () => editor.chain().focus().toggleBold().run(), className: 'font-bold' },
    { label: 'I', title: 'Italic', active: state.italic, onClick: () => editor.chain().focus().toggleItalic().run(), className: 'italic' },
    { label: 'H2', title: 'Heading', active: state.h2, onClick: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: 'H3', title: 'Subheading', active: state.h3, onClick: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
    { label: '• List', title: 'Bullet list', active: state.bulletList, onClick: () => editor.chain().focus().toggleBulletList().run() },
    { label: '1. List', title: 'Numbered list', active: state.orderedList, onClick: () => editor.chain().focus().toggleOrderedList().run() },
    { label: '“ Quote', title: 'Quote', active: state.blockquote, onClick: () => editor.chain().focus().toggleBlockquote().run() },
    { label: 'Link', title: 'Add or remove link', active: state.link, onClick: setLink },
  ]

  return (
    <div className="flex flex-wrap gap-1 border-b bg-muted/50 p-1">
      {buttons.map((button) => (
        <button
          key={button.title}
          type="button" // stops the click from submitting the form
          title={button.title}
          onClick={button.onClick}
          className={cn(
            'rounded px-2 py-1 text-sm hover:bg-background',
            button.active && 'bg-background shadow-sm',
            button.className,
          )}
        >
          {button.label}
        </button>
      ))}
      <span className="mx-1 w-px bg-border" />
      <button type="button" title="Undo" disabled={!state.canUndo} onClick={() => editor.chain().focus().undo().run()} className="rounded px-2 py-1 text-sm hover:bg-background disabled:opacity-40">
        Undo
      </button>
      <button type="button" title="Redo" disabled={!state.canRedo} onClick={() => editor.chain().focus().redo().run()} className="rounded px-2 py-1 text-sm hover:bg-background disabled:opacity-40">
        Redo
      </button>
    </div>
  )
}