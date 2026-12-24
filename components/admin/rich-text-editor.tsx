'use client'

import { useRef, useState } from 'react'
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import { Placeholder } from '@tiptap/extensions'
import { Bold, Code, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Minus, Pilcrow, Quote, Redo2, SquareCode, Strikethrough, Underline, Undo2, Unlink } from 'lucide-react'
import { uploadImage } from './upload'

const extensions = [
  StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, defaultProtocol: 'https' } }),
  Image,
  Placeholder.configure({ placeholder: 'Write the full text here. You can paste from Word or Google Docs, and drop images in.' }),
]

type Props = { initial: string; onChange: (html: string) => void; onBusy: (busy: boolean) => void; labelledBy: string }

export function RichTextEditor({ initial, onChange, onBusy, labelledBy }: Props) {
  const [error, setError] = useState('')
  const editorRef = useRef<Editor | null>(null)

  async function insertImages(files: File[], at?: number) {
    setError('')
    onBusy(true)
    try {
      for (const file of files) {
        const src = await uploadImage(file)
        const editor = editorRef.current
        if (!editor || editor.isDestroyed) return
        const position = Math.min(at ?? editor.state.selection.to, editor.state.doc.content.size)
        editor.chain().focus().insertContentAt(position, { type: 'image', attrs: { src, alt: '' } }).run()
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The image could not be uploaded.')
    } finally {
      onBusy(false)
    }
  }

  const imagesIn = (data: DataTransfer | null) => [...(data?.files ?? [])].filter((file) => file.type.startsWith('image/'))
  const editor = useEditor({
    extensions,
    content: initial,
    textDirection: 'auto',
    immediatelyRender: false,
    editorProps: {
      attributes: { class: 'rich-text', role: 'textbox', 'aria-multiline': 'true', 'aria-labelledby': labelledBy },
      handlePaste: (_view, event) => {
        const files = imagesIn(event.clipboardData)
        if (!files.length || event.clipboardData?.getData('text/html')) return false
        void insertImages(files)
        return true
      },
      handleDrop: (view, event, _slice, moved) => {
        const files = moved ? [] : imagesIn(event.dataTransfer)
        if (!files.length) return false
        event.preventDefault()
        void insertImages(files, view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos)
        return true
      },
    },
    onCreate: ({ editor: created }) => { editorRef.current = created },
    onUpdate: ({ editor: updated }) => onChange(updated.getHTML()),
  })

  if (!editor) return <div className="adm-editor adm-editor-loading">Loading editor...</div>
  return (
    <div className="adm-editor">
      <Toolbar editor={editor} onImages={(files) => void insertImages(files)} />
      {error && <p className="adm-error" role="alert">{error}</p>}
      <EditorContent editor={editor} />
    </div>
  )
}

function Toolbar({ editor, onImages }: { editor: Editor; onImages: (files: File[]) => void }) {
  const fileInput = useRef<HTMLInputElement>(null)
  const [linkValue, setLinkValue] = useState<string | null>(null)
  const [linkError, setLinkError] = useState('')
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      paragraph: current.isActive('paragraph'), h2: current.isActive('heading', { level: 2 }), h3: current.isActive('heading', { level: 3 }),
      bold: current.isActive('bold'), italic: current.isActive('italic'), underline: current.isActive('underline'), strike: current.isActive('strike'), code: current.isActive('code'),
      bullet: current.isActive('bulletList'), ordered: current.isActive('orderedList'), quote: current.isActive('blockquote'), codeBlock: current.isActive('codeBlock'),
      link: current.isActive('link'), image: current.isActive('image'), alt: String(current.getAttributes('image').alt ?? ''),
      undo: current.can().undo(), redo: current.can().redo(),
    }),
  })
  const run = () => editor.chain().focus()

  const button = (label: string, icon: React.ReactNode, action: () => void, active?: boolean, disabled?: boolean) => (
    <button type="button" title={label} aria-label={label} aria-pressed={active} disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={action}>{icon}</button>
  )

  function applyLink() {
    const value = (linkValue ?? '').trim()
    if (!value) return
    const href = /^(https?:|mailto:|tel:|\/|#)/i.test(value) ? value : value.includes('@') && !value.includes('/') ? `mailto:${value}` : `https://${value}`
    if (/^https?:/i.test(href) && !URL.canParse(href)) return setLinkError('Enter a full link, such as https://example.com')
    if (editor.state.selection.empty && !editor.isActive('link')) run().insertContent({ type: 'text', text: value, marks: [{ type: 'link', attrs: { href } }] }).run()
    else run().extendMarkRange('link').setLink({ href }).run()
    setLinkValue(null)
    setLinkError('')
  }

  return (
    <div className="adm-toolbar-wrap">
      <div className="adm-toolbar" role="toolbar" aria-label="Text formatting">
        {button('Undo', <Undo2 />, () => run().undo().run(), undefined, !state.undo)}
        {button('Redo', <Redo2 />, () => run().redo().run(), undefined, !state.redo)}
        <i />
        {button('Normal text', <Pilcrow />, () => run().setParagraph().run(), state.paragraph)}
        {button('Heading', <Heading2 />, () => run().toggleHeading({ level: 2 }).run(), state.h2)}
        {button('Small heading', <Heading3 />, () => run().toggleHeading({ level: 3 }).run(), state.h3)}
        <i />
        {button('Bold', <Bold />, () => run().toggleBold().run(), state.bold)}
        {button('Italic', <Italic />, () => run().toggleItalic().run(), state.italic)}
        {button('Underline', <Underline />, () => run().toggleUnderline().run(), state.underline)}
        {button('Strikethrough', <Strikethrough />, () => run().toggleStrike().run(), state.strike)}
        {button('Inline code', <Code />, () => run().toggleCode().run(), state.code)}
        <i />
        {button('Bullet list', <List />, () => run().toggleBulletList().run(), state.bullet)}
        {button('Numbered list', <ListOrdered />, () => run().toggleOrderedList().run(), state.ordered)}
        {button('Quote', <Quote />, () => run().toggleBlockquote().run(), state.quote)}
        {button('Code block', <SquareCode />, () => run().toggleCodeBlock().run(), state.codeBlock)}
        {button('Divider', <Minus />, () => run().setHorizontalRule().run())}
        <i />
        {button('Add or edit link', <Link2 />, () => setLinkValue(String(editor.getAttributes('link').href ?? '')), state.link)}
        {button('Remove link', <Unlink />, () => run().extendMarkRange('link').unsetLink().run(), undefined, !state.link)}
        {button('Add image', <ImagePlus />, () => fileInput.current?.click())}
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden onChange={(event) => { onImages([...(event.target.files ?? [])]); event.target.value = '' }} />
      </div>
      {linkValue !== null && (
        <div className="adm-toolbar-row">
          <input autoFocus aria-label="Link address" placeholder="https://example.com" value={linkValue} onChange={(event) => setLinkValue(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); applyLink() } if (event.key === 'Escape') { setLinkValue(null); editor.commands.focus() } }} />
          <button type="button" className="adm-btn adm-btn-primary" onClick={applyLink}>Apply</button>
          <button type="button" className="adm-btn" onClick={() => { setLinkValue(null); setLinkError('') }}>Cancel</button>
          {linkError && <span className="adm-error" role="alert">{linkError}</span>}
        </div>
      )}
      {state.image && (
        <div className="adm-toolbar-row">
          <label>Image description <input dir="auto" value={state.alt} placeholder="Describe the image for people who can't see it" onChange={(event) => editor.commands.updateAttributes('image', { alt: event.target.value })} onKeyDown={(event) => { if (event.key === 'Enter') event.preventDefault() }} /></label>
        </div>
      )}
    </div>
  )
}
