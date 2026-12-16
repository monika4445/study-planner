const ICONS = { empty: '📭', error: '⚠️', search: '🔍' }

export function StateMessage({ tone = 'empty', title, message, action }) {
  return (
    <section className={`state state--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      {tone === 'loading' ? (
        <span className="spinner" aria-hidden="true" />
      ) : (
        <span className="state__icon" aria-hidden="true">
          {ICONS[tone]}
        </span>
      )}
      <h2 className="state__title">{title}</h2>
      {message && <p className="state__message">{message}</p>}
      {action && <div className="state__action">{action}</div>}
    </section>
  )
}
