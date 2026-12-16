import { describe, expect, it } from 'vitest'
import { EMPTY_SUBJECT_VALUES, validateSubject, valuesToSubject } from './subjects.js'

const valid = { ...EMPTY_SUBJECT_VALUES, name: 'Databases', credits: '4' }

describe('validateSubject', () => {
  it('accepts a valid subject', () => {
    expect(validateSubject(valid)).toEqual({})
  })

  it('requires a name that is not only spaces', () => {
    expect(validateSubject({ ...valid, name: '   ' }).name).toBe('Subject name is required.')
  })

  it.each([
    ['', 'Credits is required.'],
    ['four', 'Credits must be a number, for example 2.'],
    ['2.5', 'Credits must be a whole number.'],
    ['0', 'Credits must be between 1 and 30.'],
    ['31', 'Credits must be between 1 and 30.'],
  ])('rejects credits "%s"', (credits, message) => {
    expect(validateSubject({ ...valid, credits }).credits).toBe(message)
  })
})

describe('valuesToSubject', () => {
  it('trims text and turns credits into a number', () => {
    expect(valuesToSubject({ ...valid, name: '  Databases ', teacher: ' L. S. ' })).toEqual({
      name: 'Databases',
      teacher: 'L. S.',
      credits: 4,
      color: valid.color,
    })
  })
})
