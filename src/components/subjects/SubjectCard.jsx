import { Link } from 'react-router-dom'
import { nextOpenAssignment, summarize } from '../../domain/assignments.js'
import { formatDate } from '../../domain/dates.js'
import { plural } from '../../domain/text.js'
import { Badge } from '../ui/Badge.jsx'
import { ProgressBar } from '../ui/ProgressBar.jsx'

export function SubjectCard({ subject, assignments, today }) {
  const summary = summarize(assignments, today)
  const next = nextOpenAssignment(assignments)
  return (
    <article className="card subject-card" style={{ '--subject-color': subject.color }}>
      <h2 className="subject-card__title">
        <Link to={`/subjects/${subject.id}`} className="subject-card__link">
          {subject.name}
        </Link>
      </h2>
      <p className="subject-card__meta">
        {subject.teacher || 'No teacher added'} · {plural(subject.credits, 'credit')}
      </p>
      <ProgressBar
        percent={summary.percent}
        label={`${subject.name}: completed`}
        caption={`${summary.done} of ${plural(summary.total, 'assignment')} done`}
      />
      <div className="subject-card__footer">
        {summary.overdue > 0 && <Badge tone="danger">{summary.overdue} overdue</Badge>}
        <span className="subject-card__next">
          {next ? `Next: ${next.title}, ${formatDate(next.deadline, { withWeekday: false })}` : 'Nothing left to do'}
        </span>
      </div>
    </article>
  )
}
