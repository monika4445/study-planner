import { Link } from 'react-router-dom'

export function SubjectChip({ subject }) {
  return (
    <Link className="subject-chip" to={`/subjects/${subject.id}`} style={{ '--subject-color': subject.color }}>
      <span className="subject-chip__dot" aria-hidden="true" />
      {subject.name}
    </Link>
  )
}
