import { addDays } from '../domain/dates.js'

export function buildSeedData(seed, today) {
  return {
    subjects: seed.subjects,
    assignments: seed.assignments.map(({ dueInDays, ...assignment }) => ({
      ...assignment,
      deadline: addDays(today, dueInDays),
    })),
  }
}
