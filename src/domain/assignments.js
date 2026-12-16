import { daysBetween, isValidISODate } from './dates.js'
import { plural } from './text.js'
import { collectErrors, numberInRange, oneOf, optionalText, requiredText, toOptionalNumber } from './validation.js'

export const STATUS_OPTIONS = [
  { value: 'todo', label: 'To do' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
]

export const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]

export const HOURS_LIMITS = { min: 0.5, max: 200 }
const DUE_SOON_DAYS = 7

export const isDone = (assignment) => assignment.status === 'done'

const OPEN_STATUSES = STATUS_OPTIONS.filter((option) => option.value !== 'done').map((option) => option.value)

export function statusChange(current, status) {
  if (current && status === current.status) return { status, statusBeforeDone: current.statusBeforeDone ?? null }
  return { status, statusBeforeDone: status === 'done' ? (current?.status ?? null) : null }
}

export function withDone(assignment, done) {
  const restored = OPEN_STATUSES.includes(assignment.statusBeforeDone) ? assignment.statusBeforeDone : 'todo'
  return { ...assignment, ...statusChange(assignment, done ? 'done' : restored) }
}

export const isOverdue = (assignment, today) => !isDone(assignment) && assignment.deadline < today

export function completionPercent(assignments) {
  if (assignments.length === 0) return 0
  return Math.floor((assignments.filter(isDone).length / assignments.length) * 100)
}

export const ASSIGNMENT_FILTERS = [
  { value: 'open', label: 'Not done', matches: (assignment) => !isDone(assignment) },
  { value: 'overdue', label: 'Overdue', matches: isOverdue },
  { value: 'done', label: 'Done', matches: isDone },
  { value: 'all', label: 'All', matches: () => true },
]

export function findFilter(value) {
  return ASSIGNMENT_FILTERS.find((filter) => filter.value === value) ?? ASSIGNMENT_FILTERS[0]
}

export const SORT_OPTIONS = [
  { value: 'soonest', label: 'Deadline: soonest first' },
  { value: 'latest', label: 'Deadline: latest first' },
]

export function sortByDeadline(assignments, order = 'soonest') {
  const direction = order === 'latest' ? -1 : 1
  return [...assignments].sort(
    (a, b) => direction * a.deadline.localeCompare(b.deadline) || a.title.localeCompare(b.title),
  )
}

export function summarize(assignments, today) {
  const open = assignments.filter((assignment) => !isDone(assignment))
  return {
    total: assignments.length,
    done: assignments.length - open.length,
    overdue: open.filter((assignment) => isOverdue(assignment, today)).length,
    dueSoon: open.filter((assignment) => {
      const days = daysBetween(today, assignment.deadline)
      return days >= 0 && days <= DUE_SOON_DAYS
    }).length,
    percent: completionPercent(assignments),
  }
}

export function nextOpenAssignment(assignments) {
  return sortByDeadline(assignments.filter((assignment) => !isDone(assignment)))[0] ?? null
}

export function deadlineInfo(assignment, today) {
  if (isDone(assignment)) return { tone: 'success', label: 'Completed' }
  const days = daysBetween(today, assignment.deadline)
  if (days < 0) return { tone: 'danger', label: `Overdue by ${plural(-days, 'day')}` }
  if (days === 0) return { tone: 'warning', label: 'Due today' }
  if (days === 1) return { tone: 'warning', label: 'Due tomorrow' }
  return { tone: days <= DUE_SOON_DAYS ? 'warning' : 'neutral', label: `Due in ${plural(days, 'day')}` }
}

export function labelOf(options, value) {
  return options.find((option) => option.value === value)?.label ?? value
}

export function emptyAssignmentValues(subjectId = '') {
  return { title: '', subjectId, deadline: '', status: 'todo', priority: 'medium', estimatedHours: '', notes: '' }
}

export function assignmentToValues(assignment) {
  return {
    title: assignment.title,
    subjectId: assignment.subjectId,
    deadline: assignment.deadline,
    status: assignment.status,
    priority: assignment.priority,
    estimatedHours: assignment.estimatedHours == null ? '' : String(assignment.estimatedHours),
    notes: assignment.notes ?? '',
  }
}

export function valuesToAssignment(values) {
  return {
    title: values.title.trim(),
    subjectId: values.subjectId,
    deadline: values.deadline,
    status: values.status,
    priority: values.priority,
    estimatedHours: toOptionalNumber(values.estimatedHours),
    notes: values.notes.trim(),
  }
}

export function validateAssignment(values, subjectExists) {
  return collectErrors({
    title: requiredText(values.title, 'Title', 120),
    subjectId: values.subjectId && subjectExists(values.subjectId) ? undefined : 'Choose a subject.',
    deadline: isValidISODate(values.deadline) ? undefined : 'Pick a deadline date.',
    status: oneOf(values.status, STATUS_OPTIONS, 'Choose a status.'),
    priority: oneOf(values.priority, PRIORITY_OPTIONS, 'Choose a priority.'),
    estimatedHours: numberInRange(values.estimatedHours, { label: 'Estimated hours', ...HOURS_LIMITS }),
    notes: optionalText(values.notes, 'Notes', 1000),
  })
}
