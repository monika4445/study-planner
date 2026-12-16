export function ConflictNotice({ what, onLoadLatest }) {
  return (
    <section className="conflict" role="alert">
      <p className="conflict__text">
        This {what} was changed in another tab or on another device, so your changes were not saved. Load the latest
        version, then make your changes again.
      </p>
      <button type="button" className="btn btn--primary" onClick={onLoadLatest}>
        Load the latest version
      </button>
    </section>
  )
}
