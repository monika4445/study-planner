import { useEffect, useRef, useState } from 'react'

export function ConfirmDelete({ buttonLabel, question, onConfirm }) {
  const [isOpen, setIsOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState('')
  const confirmButton = useRef(null)
  const openButton = useRef(null)
  const wasOpen = useRef(false)

  useEffect(() => {
    if (isOpen) confirmButton.current?.focus()
    else if (wasOpen.current) openButton.current?.focus()
    wasOpen.current = isOpen
  }, [isOpen])

  async function confirm() {
    setIsDeleting(true)
    setError('')
    try {
      await onConfirm()
    } catch (deleteError) {
      setError(deleteError.message)
      setIsDeleting(false)
    }
  }

  if (!isOpen) {
    return (
      <button ref={openButton} type="button" className="btn btn--danger-outline" onClick={() => setIsOpen(true)}>
        {buttonLabel}
      </button>
    )
  }

  return (
    <div
      className="confirm"
      role="alertdialog"
      aria-label={buttonLabel}
      onKeyDown={(event) => event.key === 'Escape' && !isDeleting && setIsOpen(false)}
    >
      <p className="confirm__question">{question}</p>
      <div className="confirm__actions">
        <button ref={confirmButton} type="button" className="btn btn--danger" onClick={confirm} disabled={isDeleting}>
          {isDeleting ? 'Deleting…' : `Yes, ${buttonLabel.toLowerCase()}`}
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => setIsOpen(false)} disabled={isDeleting}>
          Cancel
        </button>
      </div>
      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
