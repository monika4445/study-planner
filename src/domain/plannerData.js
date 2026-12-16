import { assignmentToValues, STATUS_OPTIONS, validateAssignment } from './assignments.js'
import { subjectToValues, validateSubject } from './subjects.js'

const isText = (value) => typeof value === 'string'
const isOptional = (value, check) => value === undefined || value === null || check(value)
const isVersion = (value) => Number.isInteger(value) && value >= 0
const isStatus = (value) => STATUS_OPTIONS.some((option) => option.value === value)

function isRecord(value) {
  return (
    typeof value === 'object' &&
    value !== null &&
    isText(value.id) &&
    value.id !== '' &&
    isOptional(value.version, isVersion)
  )
}

export function isValidSubject(subject) {
  return (
    isRecord(subject) &&
    isText(subject.name) &&
    isOptional(subject.teacher, isText) &&
    Object.keys(validateSubject(subjectToValues(subject))).length === 0
  )
}

export function isValidAssignment(assignment) {
  return (
    isRecord(assignment) &&
    [assignment.title, assignment.subjectId, assignment.deadline].every(isText) &&
    isOptional(assignment.notes, isText) &&
    isOptional(assignment.statusBeforeDone, isStatus) &&
    Object.keys(validateAssignment(assignmentToValues(assignment), () => true)).length === 0
  )
}

export function isValidPlannerData(data) {
  return (
    Array.isArray(data?.subjects) &&
    Array.isArray(data?.assignments) &&
    data.subjects.every(isValidSubject) &&
    data.assignments.every(isValidAssignment)
  )
}
