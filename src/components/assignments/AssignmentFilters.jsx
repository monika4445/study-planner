import { useId } from 'react'
import { ASSIGNMENT_FILTERS, SORT_OPTIONS } from '../../domain/assignments.js'
import { SearchInput } from '../ui/SearchInput.jsx'

export function AssignmentFilters({ filters, onChange, subjects, counts }) {
  const subjectId = useId()
  const sortId = useId()
  return (
    <section className="card filters" aria-label="Filter assignments">
      <div className="segmented" role="radiogroup" aria-label="Show">
        {ASSIGNMENT_FILTERS.map((filter) => (
          <label key={filter.value} className="segmented__option">
            <input
              type="radio"
              name="status-filter"
              value={filter.value}
              checked={filters.status === filter.value}
              onChange={() => onChange('status', filter.value)}
            />
            <span>
              {filter.label} <span className="segmented__count">{counts[filter.value]}</span>
            </span>
          </label>
        ))}
      </div>
      <div className="filters__row">
        <SearchInput
          label="Search by title"
          value={filters.q}
          onChange={(value) => onChange('q', value)}
          placeholder="e.g. quiz"
        />
        <div className="field field--inline">
          <label className="field__label" htmlFor={subjectId}>
            Subject
          </label>
          <select
            id={subjectId}
            className="field__control"
            value={filters.subject}
            onChange={(event) => onChange('subject', event.target.value)}
          >
            <option value="all">All subjects</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field field--inline">
          <label className="field__label" htmlFor={sortId}>
            Sort by
          </label>
          <select
            id={sortId}
            className="field__control"
            value={filters.sort}
            onChange={(event) => onChange('sort', event.target.value)}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  )
}
