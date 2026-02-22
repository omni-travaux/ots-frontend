import { useEffect, useRef } from 'react'
import Quill from 'quill'
import 'quill/dist/quill.snow.css'

interface QuillEditorProps {
  value: string
  onChange: (html: string) => void
  placeholder?: string
  minHeight?: number
}

const TOOLBAR_OPTIONS = [
  ['bold', 'italic', 'underline'],
  [{ align: [] }],
  [{ list: 'ordered' }, { list: 'bullet' }],
  ['clean'],
]

const QuillEditor: React.FC<QuillEditorProps> = ({
  value,
  onChange,
  placeholder = '',
  minHeight = 120,
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const quillRef = useRef<Quill | null>(null)
  const onChangeRef = useRef(onChange)
  const isInternalChange = useRef(false)

  // Keep onChange ref current without re-running effects
  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  // Initialize Quill once on mount
  useEffect(() => {
    if (!containerRef.current || quillRef.current) return

    const quill = new Quill(containerRef.current, {
      theme: 'snow',
      placeholder,
      modules: { toolbar: TOOLBAR_OPTIONS },
    })

    if (value) {
      quill.clipboard.dangerouslyPasteHTML(value)
    }

    quill.on('text-change', () => {
      isInternalChange.current = true
      onChangeRef.current(quill.getSemanticHTML())
      isInternalChange.current = false
    })

    quillRef.current = quill

    return () => {
      quillRef.current = null
      if (containerRef.current) {
        containerRef.current.innerHTML = ''
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Sync external value changes (e.g. initial load from server)
  const prevValueRef = useRef(value)
  useEffect(() => {
    if (isInternalChange.current) return
    if (!quillRef.current) return
    if (value === prevValueRef.current) return

    prevValueRef.current = value
    quillRef.current.clipboard.dangerouslyPasteHTML(value || '')
  }, [value])

  return (
    <div
      style={{
        border: '1px solid #d9d9d9',
        borderRadius: '6px',
        overflow: 'hidden',
      }}
    >
      <div ref={containerRef} style={{ minHeight }} />
    </div>
  )
}

export default QuillEditor
