import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AssignmentList } from '../components/assignments/AssignmentList.jsx'
import { ConfirmDelete } from '../components/ui/ConfirmDelete.jsx'
import { PageHeader } from '../components/ui/PageHeader.jsx'
import { ProgressSummary } from '../components/ui/ProgressSummary.jsx'
import { StateMessage } from '../components/ui/StateMessage.jsx'
import { isDone, sortByDeadline, summarize } from '../domain/assignments.js'
import { plural } from '../domain/text.js'
import { usePlanner } from '../hooks/usePlanner.js'
import { useGoBack } from '../hooks/useReturnPath.js'
import { useToday } from '../hooks/useToday.js'
import { NotFoundPage } from './NotFoundPage.jsx'

export function SubjectDetailsPage() {
  const { subjectId } = useParams()
  const { subjectsById, assignmentsBySubject, deleteSubject } = usePlanner()
  const subject = subjectsById.get(subjectId)
  const assignments = assignmentsBySubject.get(subjectId)
  const today = useToday()
  const goBack = useGoBack('/subjects')
  const [isLeaving, setIsLeaving] = useState(false)

  const { open, done, summary } = useMemo(() => {
    const sorted = sortByDeadline(assignments ?? [])
    return {
      open: sorted.filter((assignment) => !isDone(assignment)),
      done: sorted.filter(isDone).reverse(),
      summary: summarize(sorted, today),
    }
  }, [assignments, today])

  if (!subject) return isLeaving ? null : <NotFoundPage what="subject" />

  const newAssignmentLink = `/assignments/new?subject=${subject.id}`

  return (
    <>
      <PageHeader
        title={subject.name}
        description={`${subject.teacher || 'No teacher added'} · ${plural(subject.credits, 'credit')}`}
        back={{ to: '/subjects', label: 'All subjects' }}
        actions={
          <>
            <Link to={`/subjects/${subject.id}/edit`} className="btn btn--secondary">
              Edit subject
            </Link>
            <Link to={newAssignmentLink} className="btn btn--primary">
              + New assignment
            </Link>
          </>
        }
      />

      <ProgressSummary summary={summary} label={`Progress in ${subject.name}`} color={subject.color} />

      {summary.total === 0 ? (
        <StateMessage
          title="No assignments in this subject yet"
          message="Add homework, projects or exams with their deadlines to track them here."
          action={
            <Link to={newAssignmentLink} className="btn btn--primary">
              + Add an assignment
            </Link>
          }
        />
      ) : (
        <>
          <section className="section" aria-labelledby="open-heading">
            <h2 id="open-heading" className="section__title">
              To do <span className="section__count">{open.length}</span>
            </h2>
            {open.length > 0 ? (
              <AssignmentList assignments={open} today={today} label="To do" showSubject={false} />
            ) : (
              <p className="section__empty">Everything in this subject is done. Well done!</p>
            )}
          </section>
          {done.length > 0 && (
            <section className="section" aria-labelledby="done-heading">
              <h2 id="done-heading" className="section__title">
                Done <span className="section__count">{done.length}</span>
              </h2>
              <AssignmentList assignments={done} today={today} label="Done" showSubject={false} />
            </section>
          )}
        </>
      )}

      <section className="card danger-zone" aria-labelledby="danger-heading">
        <h2 id="danger-heading" className="section__title">
          Delete this subject
        </h2>
        <p className="danger-zone__text">
          This also deletes its {plural(summary.total, 'assignment')}. It cannot be undone.
        </p>
        <ConfirmDelete
          buttonLabel="Delete subject"
          question={`Delete "${subject.name}" and its ${plural(summary.total, 'assignment')}?`}
          onConfirm={async () => {
            setIsLeaving(true)
            try {
              await deleteSubject(subject.id)
            } catch (error) {
              setIsLeaving(false)
              throw error
            }
            goBack()
          }}
        />
      </section>
    </>
  )
}
