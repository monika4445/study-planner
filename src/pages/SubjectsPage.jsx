import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { SubjectCard } from '../components/subjects/SubjectCard.jsx'
import { PageHeader } from '../components/ui/PageHeader.jsx'
import { SearchInput } from '../components/ui/SearchInput.jsx'
import { StateMessage } from '../components/ui/StateMessage.jsx'
import { sortSubjectsByName } from '../domain/subjects.js'
import { matchesQuery } from '../domain/text.js'
import { usePlanner } from '../hooks/usePlanner.js'
import { useToday } from '../hooks/useToday.js'
import { useUrlFilters } from '../hooks/useUrlFilters.js'

const DEFAULT_FILTERS = { q: '' }

export function SubjectsPage() {
  const { subjects, assignmentsBySubject } = usePlanner()
  const { filters, setFilter } = useUrlFilters(DEFAULT_FILTERS)
  const today = useToday()

  const visible = useMemo(
    () => sortSubjectsByName(subjects.filter((subject) => matchesQuery(filters.q, subject.name, subject.teacher))),
    [subjects, filters.q],
  )

  return (
    <>
      <PageHeader
        title="Subjects"
        description="The courses you study this semester and how far along you are in each."
        actions={
          <Link to="/subjects/new" className="btn btn--primary">
            + New subject
          </Link>
        }
      />
      {subjects.length === 0 ? (
        <StateMessage
          title="No subjects yet"
          message="Add the subjects you study this semester. Then you can add assignments and deadlines to each one."
          action={
            <Link to="/subjects/new" className="btn btn--primary">
              + Add your first subject
            </Link>
          }
        />
      ) : (
        <>
          <div className="toolbar">
            <SearchInput
              label="Search subjects"
              value={filters.q}
              onChange={(value) => setFilter('q', value)}
              placeholder="Subject or teacher name"
            />
          </div>
          {visible.length > 0 ? (
            <div className="subject-grid">
              {visible.map((subject) => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  assignments={assignmentsBySubject.get(subject.id) ?? []}
                  today={today}
                />
              ))}
            </div>
          ) : (
            <StateMessage
              tone="search"
              title={`No subjects match "${filters.q}"`}
              message="Check the spelling or search by the teacher's name."
              action={
                <button type="button" className="btn btn--secondary" onClick={() => setFilter('q', '')}>
                  Clear search
                </button>
              }
            />
          )}
        </>
      )}
    </>
  )
}
