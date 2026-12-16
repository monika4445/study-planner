import { describe, expect, it } from 'vitest'
import { assignment, subject } from '../test/fixtures.js'
import { isValidPlannerData } from './plannerData.js'

describe('isValidPlannerData', () => {
  it('accepts data the app writes, with or without versions', () => {
    expect(
      isValidPlannerData({ subjects: [subject(), subject({ id: 'b', version: 4 })], assignments: [assignment()] }),
    ).toBe(true)
  })

  it('accepts an assignment whose subject is missing, so the user can still fix it', () => {
    expect(isValidPlannerData({ subjects: [], assignments: [assignment({ subjectId: 'gone' })] })).toBe(true)
  })

  it.each([
    ['lists are missing', {}],
    ['a subject has no id', { subjects: [{ ...subject(), id: undefined }], assignments: [] }],
    ['credits are not a number', { subjects: [subject({ credits: 'many' })], assignments: [] }],
    ['a deadline is missing', { subjects: [], assignments: [assignment({ deadline: undefined })] }],
    ['a title is not text', { subjects: [], assignments: [assignment({ title: 5 })] }],
    ['a status is unknown', { subjects: [], assignments: [assignment({ status: 'maybe' })] }],
    ['a version is negative', { subjects: [subject({ version: -1 })], assignments: [] }],
  ])('rejects data when %s', (_case, data) => {
    expect(isValidPlannerData(data)).toBe(false)
  })
})
