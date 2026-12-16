import { usePlanner } from '../../hooks/usePlanner.js'
import { AssignmentItem } from './AssignmentItem.jsx'

export function AssignmentList({ assignments, today, label, showSubject = true }) {
  const { subjectsById } = usePlanner()
  return (
    <ul className="task-list" aria-label={label}>
      {assignments.map((assignment) => (
        <AssignmentItem
          key={assignment.id}
          assignment={assignment}
          subject={subjectsById.get(assignment.subjectId)}
          showSubject={showSubject}
          today={today}
        />
      ))}
    </ul>
  )
}
