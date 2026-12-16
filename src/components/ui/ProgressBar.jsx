export function ProgressBar({ percent, label, caption }) {
  return (
    <div className="progress">
      <div className="progress__label">
        <span>{caption}</span>
        <strong>{percent}%</strong>
      </div>
      <div
        className="progress__track"
        role="progressbar"
        aria-label={label}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="progress__fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
