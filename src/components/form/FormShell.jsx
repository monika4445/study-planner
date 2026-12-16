import { Link } from 'react-router-dom'
import { plural } from '../../domain/text.js'

export function FormShell({ form, label, submitLabel, cancelTo, children }) {
  const errorCount = Object.keys(form.errors).length
  return (
    <form className="card form" noValidate onSubmit={form.handleSubmit} aria-label={label}>
      <p className="form__legend">
        Fields marked <span className="field__required">*</span> are required.
      </p>
      {errorCount > 0 && (
        <p className="form__alert" role="alert">
          Please fix {plural(errorCount, 'field')} highlighted below.
        </p>
      )}
      {children}
      {form.submitError && (
        <p className="form__alert" role="alert">
          {form.submitError}
        </p>
      )}
      <div className="form__actions">
        <button type="submit" className="btn btn--primary" disabled={form.isSubmitting}>
          {form.isSubmitting ? 'Saving…' : submitLabel}
        </button>
        <Link to={cancelTo} className="btn btn--ghost">
          Cancel
        </Link>
      </div>
    </form>
  )
}
