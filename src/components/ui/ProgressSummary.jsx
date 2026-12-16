import { ProgressBar } from './ProgressBar.jsx'
import { StatList } from './StatList.jsx'

export function ProgressSummary({ summary, label, color }) {
  return (
    <section className="card summary" aria-label={label} style={color ? { '--subject-color': color } : undefined}>
      <ProgressBar
        percent={summary.percent}
        label={`${label}: completed`}
        caption={`${summary.done} of ${summary.total} assignments done`}
      />
      <StatList
        label={label}
        items={[
          { label: 'Completed', value: `${summary.percent}%`, tone: 'success' },
          { label: 'Overdue', value: summary.overdue, tone: summary.overdue > 0 ? 'danger' : 'neutral' },
          { label: 'Due in 7 days', value: summary.dueSoon, tone: 'warning' },
          { label: 'Total', value: summary.total },
        ]}
      />
    </section>
  )
}
