import { useMemo } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AssignmentForm } from '../components/assignments/AssignmentForm.jsx'
import { ConfirmDelete } from '../components/ui/ConfirmDelete.jsx'
import { PageHeader } from '../components/ui/PageHeader.jsx'
import { StateMessage } from '../components/ui/StateMessage.jsx'
import { assignmentToValues, emptyAssignmentValues, valuesToAssignment } from '../domain/assignments.js'
import { sortSubjectsByName } from '../domain/subjects.js'
import { usePlanner } from '../hooks/usePlanner.js'
import { useReturnPath } from '../hooks/useReturnPath.js'
import { NotFoundPage } from './NotFoundPage.jsx'

export function AssignmentEditorPage() {
  const { assignmentId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { subjects, subjectsById, assignmentsById, saveAssignment, deleteAssignment } = usePlanner()
  const assignment = assignmentId ? assignmentsById.get(assignmentId) : null
  const sortedSubjects = useMemo(() => sortSubjectsByName(subjects), [subjects])
  const presetSubject = searchParams.get('subject')
  const backTo = useReturnPath(subjectsById.has(presetSubject) ? `/subjects/${presetSubject}` : '/assignments')

  if (assignmentId && !assignment) return <NotFoundPage what="assignment" />

  const header = (
    <PageHeader
      title={assignment ? 'Edit assignment' : 'New assignment'}
      description={assignment ? assignment.title : 'Add homework, a project or an exam with its deadline.'}
      back={{ to: backTo, label: 'Back' }}
    />
  )

  if (subjects.length === 0) {
    return (
      <>
        {header}
        <StateMessage
          title="Add a subject first"
          message="Every assignment belongs to a subject, so you need at least one subject."
          action={
            <Link to="/subjects/new" className="btn btn--primary">
              + Add a subject
            </Link>
          }
        />
      </>
    )
  }

  const defaultSubjectId = subjectsById.has(presetSubject)
    ? presetSubject
    : sortedSubjects.length === 1
      ? sortedSubjects[0].id
      : ''

  return (
    <>
      {header}
      <AssignmentForm
        key={assignmentId ?? 'new'}
        initialValues={assignment ? assignmentToValues(assignment) : emptyAssignmentValues(defaultSubjectId)}
        subjects={sortedSubjects}
        submitLabel={assignment ? 'Save changes' : 'Add assignment'}
        cancelTo={backTo}
        onSubmit={async (values) => {
          await saveAssignment(valuesToAssignment(values), assignment?.id)
          navigate(backTo, { replace: true })
        }}
      />
      {assignment && (
        <section className="card danger-zone" aria-labelledby="danger-heading">
          <h2 id="danger-heading" className="section__title">
            Delete this assignment
          </h2>
          <p className="danger-zone__text">It will be removed from your planner. This cannot be undone.</p>
          <ConfirmDelete
            buttonLabel="Delete assignment"
            question={`Delete "${assignment.title}"?`}
            onConfirm={async () => {
              await deleteAssignment(assignment.id)
              navigate(backTo, { replace: true })
            }}
          />
        </section>
      )}
    </>
  )
}
