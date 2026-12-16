import { collectErrors, numberInRange, oneOf, optionalText, requiredText } from './validation.js'

export const SUBJECT_COLORS = [
  { value: '#4f46e5', label: 'Indigo' },
  { value: '#0f766e', label: 'Teal' },
  { value: '#be185d', label: 'Pink' },
  { value: '#b45309', label: 'Amber' },
  { value: '#0369a1', label: 'Blue' },
  { value: '#7c3aed', label: 'Violet' },
  { value: '#15803d', label: 'Green' },
  { value: '#475569', label: 'Slate' },
]

export const CREDIT_LIMITS = { min: 1, max: 30 }

export const EMPTY_SUBJECT_VALUES = {
  name: '',
  teacher: '',
  credits: '',
  color: SUBJECT_COLORS[0].value,
}

export function subjectToValues(subject) {
  return {
    name: subject.name,
    teacher: subject.teacher ?? '',
    credits: String(subject.credits),
    color: subject.color,
  }
}

export function valuesToSubject(values) {
  return {
    name: values.name.trim(),
    teacher: values.teacher.trim(),
    credits: Number(values.credits),
    color: values.color,
  }
}

export function validateSubject(values) {
  return collectErrors({
    name: requiredText(values.name, 'Subject name', 80),
    teacher: optionalText(values.teacher, 'Teacher', 80),
    credits: numberInRange(values.credits, { label: 'Credits', ...CREDIT_LIMITS, integer: true, required: true }),
    color: oneOf(values.color, SUBJECT_COLORS, 'Choose a color.'),
  })
}

export function sortSubjectsByName(subjects) {
  return [...subjects].sort((a, b) => a.name.localeCompare(b.name))
}
