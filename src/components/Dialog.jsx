import { useEffect, useId, useRef } from 'react'

/** A modal dialog. Esc closes it, and focus goes back to where it was. */
export default function Dialog({ title, onClose, children }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    const opener = document.activeElement
    // jsdom has no showModal.
    if (dialog.showModal) dialog.showModal()
    else dialog.setAttribute('open', '')
    return () => {
      dialog.close?.()
      opener?.focus?.()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        event.preventDefault() // one close, not a second one from the browser's cancel
        event.stopPropagation()
        onClose()
      }}
      className="m-auto max-h-[90svh] w-[min(92vw,34rem)] overflow-auto rounded-xl border border-line bg-surface p-4 text-text backdrop:bg-black/70"
    >
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 id={titleId} className="text-2xl">
          {title}
        </h2>
        <button type="button" onClick={onClose} className="min-h-11 rounded-lg border border-muted px-3 text-sm">
          Close
        </button>
      </div>
      {children}
    </dialog>
  )
}
