import { useState } from 'react'
import { Link } from 'react-router-dom'
import { deadlineInfo, isDone, labelOf, STATUS_OPTIONS } from '../../domain/assignments.js'
import { formatDate } from '../../domain/dates.js'
import { usePlanner } from '../../hooks/usePlanner.js'
import { useCurrentPath } from '../../hooks/useReturnPath.js'
import { Badge } from '../ui/Badge.jsx'
import { SubjectChip } from '../ui/SubjectChip.jsx'

export function AssignmentItem({ assignment, subject, showSubject, today }) {
  const { setAssignmentDone } = usePlanner()
  const currentPath = useCurrentPath()
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const done = isDone(assignment)
  const deadline = deadlineInfo(assignment, today)
  const editLink = `/assignments/${assignment.id}/edit`

  async function toggleDone() {
    setIsSaving(true)
    setError('')
    try {
      await setAssignmentDone(assignment, !done)
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <li className={`task ${done ? 'task--done' : ''}`}>
      <input
        type="checkbox"
        className="task__check"
        checked={done}
        disabled={isSaving}
        onChange={toggleDone}
        aria-label={done ? `Mark "${assignment.title}" as not done` : `Mark "${assignment.title}" as done`}
      />
      <div className="task__body">
        <Link to={editLink} state={{ from: currentPath }} className="task__title">
          {assignment.title}
        </Link>
        <div className="task__meta">
          {showSubject && (subject ? <SubjectChip subject={subject} /> : <Badge tone="warning">No subject</Badge>)}
          <span className="task__date">{formatDate(assignment.deadline)}</span>
          <Badge tone={deadline.tone}>{deadline.label}</Badge>
          {assignment.status === 'in-progress' && (
            <Badge tone="info">{labelOf(STATUS_OPTIONS, assignment.status)}</Badge>
          )}
          {assignment.priority === 'high' && !done && <Badge tone="danger-soft">High priority</Badge>}
        </div>
        {error && (
          <p className="field__error" role="alert">
            Could not update this assignment. {error}
          </p>
        )}
      </div>
      <Link
        to={editLink}
        state={{ from: currentPath }}
        className="btn btn--ghost btn--small"
        aria-label={`Edit "${assignment.title}"`}
      >
        Edit
      </Link>
    </li>
  )
}
