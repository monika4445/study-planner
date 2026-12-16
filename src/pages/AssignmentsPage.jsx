import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { AssignmentFilters } from '../components/assignments/AssignmentFilters.jsx'
import { AssignmentList } from '../components/assignments/AssignmentList.jsx'
import { PageHeader } from '../components/ui/PageHeader.jsx'
import { ProgressSummary } from '../components/ui/ProgressSummary.jsx'
import { StateMessage } from '../components/ui/StateMessage.jsx'
import { ASSIGNMENT_FILTERS, findFilter, sortByDeadline, summarize } from '../domain/assignments.js'
import { sortSubjectsByName } from '../domain/subjects.js'
import { matchesQuery } from '../domain/text.js'
import { usePlanner } from '../hooks/usePlanner.js'
import { useToday } from '../hooks/useToday.js'
import { useUrlFilters } from '../hooks/useUrlFilters.js'

const DEFAULT_FILTERS = { status: 'open', q: '', subject: 'all', sort: 'soonest' }

export function AssignmentsPage() {
  const { assignments, subjects, subjectsById } = usePlanner()
  const { filters, setFilter, resetFilters, isFiltered } = useUrlFilters(DEFAULT_FILTERS)
  const today = useToday()
  const selectedSubject = subjectsById.get(filters.subject)

  const inScope = useMemo(
    () =>
      assignments.filter(
        (assignment) =>
          (!selectedSubject || assignment.subjectId === selectedSubject.id) &&
          matchesQuery(filters.q, assignment.title),
      ),
    [assignments, selectedSubject, filters.q],
  )

  const summary = useMemo(() => summarize(inScope, today), [inScope, today])

  const counts = useMemo(
    () =>
      Object.fromEntries(
        ASSIGNMENT_FILTERS.map((filter) => [filter.value, inScope.filter((a) => filter.matches(a, today)).length]),
      ),
    [inScope, today],
  )

  const visible = useMemo(() => {
    const filter = findFilter(filters.status)
    return sortByDeadline(
      inScope.filter((assignment) => filter.matches(assignment, today)),
      filters.sort,
    )
  }, [inScope, filters.status, filters.sort, today])

  const allDone = !filters.q && filters.status === 'open' && summary.total > 0 && summary.done === summary.total

  const sortedSubjects = useMemo(() => sortSubjectsByName(subjects), [subjects])

  const newAssignmentLink = selectedSubject ? `/assignments/new?subject=${selectedSubject.id}` : '/assignments/new'

  return (
    <>
      <PageHeader
        title="Assignments"
        description="Everything you need to hand in, across all your subjects."
        actions={
          subjects.length > 0 && (
            <Link to={newAssignmentLink} className="btn btn--primary">
              + New assignment
            </Link>
          )
        }
      />

      {subjects.length === 0 ? (
        <StateMessage
          title="Start by adding a subject"
          message="Assignments belong to subjects. Add the subjects you study this semester, then add their assignments."
          action={
            <Link to="/subjects/new" className="btn btn--primary">
              + Add your first subject
            </Link>
          }
        />
      ) : assignments.length === 0 ? (
        <StateMessage
          title="No assignments yet"
          message="Add your first assignment with its deadline, and the planner will remind you what is due next."
          action={
            <Link to="/assignments/new" className="btn btn--primary">
              + Add your first assignment
            </Link>
          }
        />
      ) : (
        <>
          <ProgressSummary
            summary={summary}
            label={selectedSubject ? `Progress in ${selectedSubject.name}` : 'Progress in all subjects'}
            color={selectedSubject?.color}
          />
          <AssignmentFilters filters={filters} onChange={setFilter} subjects={sortedSubjects} counts={counts} />
          {visible.length > 0 ? (
            <AssignmentList assignments={visible} today={today} label="Assignments" />
          ) : (
            <StateMessage
              tone="search"
              title={allDone ? 'Nothing left to do' : 'No assignments match these filters'}
              message={
                allDone
                  ? 'Every assignment here is done. Choose Done or All to see them.'
                  : 'Try another filter or clear the search.'
              }
              action={
                isFiltered && (
                  <button type="button" className="btn btn--secondary" onClick={resetFilters}>
                    Clear filters
                  </button>
                )
              }
            />
          )}
        </>
      )}
    </>
  )
}
