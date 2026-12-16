import { describe, expect, it } from 'vitest'
import { assignment, TODAY } from '../test/fixtures.js'
import {
  completionPercent,
  deadlineInfo,
  findFilter,
  isOverdue,
  sortByDeadline,
  summarize,
  validateAssignment,
  withDone,
  statusChange,
  emptyAssignmentValues,
} from './assignments.js'

describe('completionPercent', () => {
  it('is 0% for an empty list', () => {
    expect(completionPercent([])).toBe(0)
  })

  it('never shows 100% while an assignment is still open', () => {
    const list = Array.from({ length: 200 }, (_, index) =>
      assignment({ id: String(index), status: index === 0 ? 'todo' : 'done' }),
    )
    expect(completionPercent(list)).toBe(99)
  })

  it('is 75% when three of four assignments are done', () => {
    const list = [
      assignment({ id: '1', status: 'done' }),
      assignment({ id: '2', status: 'done' }),
      assignment({ id: '3', status: 'done' }),
      assignment({ id: '4', status: 'todo' }),
    ]
    expect(completionPercent(list)).toBe(75)
  })
})

describe('isOverdue', () => {
  it('is true when the deadline has passed and the assignment is not done', () => {
    expect(isOverdue(assignment({ deadline: '2026-12-15', status: 'in-progress' }), TODAY)).toBe(true)
  })

  it('is false when the assignment is done, even if the deadline has passed', () => {
    expect(isOverdue(assignment({ deadline: '2026-12-01', status: 'done' }), TODAY)).toBe(false)
  })

  it('is false on the deadline day itself', () => {
    expect(isOverdue(assignment({ deadline: TODAY }), TODAY)).toBe(false)
  })
})

describe('sortByDeadline', () => {
  const list = [
    assignment({ id: 'b', title: 'B', deadline: '2026-12-30' }),
    assignment({ id: 'a', title: 'A', deadline: '2026-12-18' }),
    assignment({ id: 'c', title: 'C', deadline: '2026-12-18' }),
  ]

  it('puts the soonest deadline first and breaks ties by title', () => {
    expect(sortByDeadline(list).map((item) => item.id)).toEqual(['a', 'c', 'b'])
  })

  it('can put the latest deadline first', () => {
    expect(sortByDeadline(list, 'latest')[0].id).toBe('b')
  })

  it('does not change the original list', () => {
    sortByDeadline(list)
    expect(list[0].id).toBe('b')
  })
})

describe('summarize', () => {
  it('counts done, overdue and due-soon assignments', () => {
    const summary = summarize(
      [
        assignment({ id: '1', status: 'done', deadline: '2026-12-01' }),
        assignment({ id: '2', deadline: '2026-12-10' }),
        assignment({ id: '3', deadline: '2026-12-20' }),
        assignment({ id: '4', deadline: '2027-02-01' }),
      ],
      TODAY,
    )
    expect(summary).toEqual({ total: 4, done: 1, overdue: 1, dueSoon: 1, percent: 25 })
  })
})

describe('deadlineInfo', () => {
  it.each([
    [{ deadline: '2026-12-13' }, 'Overdue by 3 days'],
    [{ deadline: '2026-12-15' }, 'Overdue by 1 day'],
    [{ deadline: TODAY }, 'Due today'],
    [{ deadline: '2026-12-17' }, 'Due tomorrow'],
    [{ deadline: '2026-12-26' }, 'Due in 10 days'],
    [{ deadline: '2026-12-01', status: 'done' }, 'Completed'],
  ])('describes %o as "%s"', (overrides, label) => {
    expect(deadlineInfo(assignment(overrides), TODAY).label).toBe(label)
  })
})

describe('withDone', () => {
  it('remembers "In progress" when ticked and brings it back when unticked', () => {
    const done = withDone(assignment({ status: 'in-progress' }), true)
    expect(done.status).toBe('done')
    const undone = withDone(done, false)
    expect(undone.status).toBe('in-progress')
    expect(undone.statusBeforeDone).toBeNull()
  })

  it('goes back to "To do" when there is no earlier status to restore', () => {
    expect(withDone(assignment({ status: 'done' }), false).status).toBe('todo')
    expect(withDone(assignment({ status: 'done', statusBeforeDone: 'done' }), false).status).toBe('todo')
  })
})

describe('statusChange', () => {
  it('remembers the earlier status when the form marks an assignment done', () => {
    expect(statusChange(assignment({ status: 'in-progress' }), 'done')).toEqual({
      status: 'done',
      statusBeforeDone: 'in-progress',
    })
  })

  it('keeps the remembered status when the status does not change', () => {
    const done = assignment({ status: 'done', statusBeforeDone: 'in-progress' })
    expect(statusChange(done, 'done').statusBeforeDone).toBe('in-progress')
  })

  it('forgets it when the assignment is no longer done', () => {
    expect(
      statusChange(assignment({ status: 'done', statusBeforeDone: 'in-progress' }), 'todo').statusBeforeDone,
    ).toBeNull()
  })
})

describe('findFilter', () => {
  it('falls back to "Not done" for an unknown value from the URL', () => {
    expect(findFilter('something-else').value).toBe('open')
  })
})

describe('validateAssignment', () => {
  const subjectExists = (id) => id === 'math'

  it('requires a title, a subject and a deadline', () => {
    expect(validateAssignment(emptyAssignmentValues(), subjectExists)).toEqual({
      title: 'Title is required.',
      subjectId: 'Choose a subject.',
      deadline: 'Pick a deadline date.',
    })
  })

  it('rejects estimated hours that are not a number or out of range', () => {
    const values = { ...emptyAssignmentValues('math'), title: 'Essay', deadline: '2026-12-20' }
    expect(validateAssignment({ ...values, estimatedHours: 'two' }, subjectExists).estimatedHours).toMatch(
      /must be a number/,
    )
    expect(validateAssignment({ ...values, estimatedHours: '0' }, subjectExists).estimatedHours).toMatch(
      /between 0.5 and 200/,
    )
    expect(validateAssignment({ ...values, estimatedHours: '' }, subjectExists)).toEqual({})
  })

  it('rejects an impossible date', () => {
    const values = { ...emptyAssignmentValues('math'), title: 'Essay', deadline: '2026-02-30' }
    expect(validateAssignment(values, subjectExists).deadline).toBe('Pick a deadline date.')
  })
})
