import { act, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createLocalApi } from './api/localApi.js'
import { assignment, createMemoryStorage, jsonResponse, subject, TODAY } from './test/fixtures.js'
import { renderApp } from './test/renderApp.jsx'

const fourAssignments = {
  subjects: [subject()],
  assignments: [
    assignment({ id: '1', title: 'Essay', status: 'done', deadline: '2026-12-10' }),
    assignment({ id: '2', title: 'Lab report', status: 'done', deadline: '2026-12-12' }),
    assignment({ id: '3', title: 'Quiz', status: 'todo', deadline: '2026-12-14' }),
    assignment({ id: '4', title: 'Project', status: 'todo', deadline: '2026-12-28' }),
  ],
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(`${TODAY}T12:00:00`))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('Assignments page', () => {
  it('shows 75% after completing three of four assignments', async () => {
    const { user } = renderApp({ route: '/assignments', data: fourAssignments })
    expect(await screen.findByText('2 of 4 assignments done')).toBeInTheDocument()

    await user.click(screen.getByRole('checkbox', { name: 'Mark "Quiz" as done' }))

    expect(await screen.findByText('3 of 4 assignments done')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: /completed/ })).toHaveAttribute('aria-valuenow', '75')
  })

  it('brings back "In progress" after ticking and unticking an assignment', async () => {
    const data = { subjects: [subject()], assignments: [assignment({ title: 'Essay', status: 'in-progress' })] }
    const { user } = renderApp({ route: '/assignments?status=all', data })
    await user.click(await screen.findByRole('checkbox', { name: 'Mark "Essay" as done' }))
    await user.click(await screen.findByRole('checkbox', { name: 'Mark "Essay" as not done' }))

    expect(await screen.findByText('In progress')).toBeInTheDocument()
  })

  it('keeps the earlier status after editing a done assignment', async () => {
    const data = {
      subjects: [subject()],
      assignments: [assignment({ id: 'e', title: 'Essay', status: 'in-progress' })],
    }
    const { user } = renderApp({ history: ['/assignments?status=all'], data })
    await user.click(await screen.findByRole('checkbox', { name: 'Mark "Essay" as done' }))
    await user.click(screen.getByRole('link', { name: 'Essay' }))
    const title = screen.getByLabelText(/Title/)
    await user.clear(title)
    await user.type(title, 'Final essay')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    await user.click(await screen.findByRole('checkbox', { name: 'Mark "Final essay" as not done' }))

    expect(await screen.findByText('In progress')).toBeInTheDocument()
  })

  it('marks an assignment whose subject is missing', async () => {
    renderApp({
      route: '/assignments',
      data: { subjects: [subject()], assignments: [assignment({ subjectId: 'gone' })] },
    })
    expect(await screen.findByText('No subject')).toBeInTheDocument()
  })

  it('shows only overdue assignments when the Overdue filter is chosen', async () => {
    const { user } = renderApp({ route: '/assignments', data: fourAssignments })
    await user.click(await screen.findByRole('radio', { name: /Overdue/ }))

    const list = screen.getByRole('list', { name: 'Assignments' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(1)
    expect(within(list).getByText('Quiz')).toBeInTheDocument()
    expect(within(list).getByText('Overdue by 2 days')).toBeInTheDocument()
  })

  it('sorts open assignments by the soonest deadline by default', async () => {
    renderApp({ route: '/assignments', data: fourAssignments })
    const list = await screen.findByRole('list', { name: 'Assignments' })
    const titles = within(list)
      .getAllByRole('link', { name: /^(Quiz|Project)$/ })
      .map((link) => link.textContent)
    expect(titles).toEqual(['Quiz', 'Project'])
  })

  it('tells the user when no assignment matches the search', async () => {
    const { user } = renderApp({ route: '/assignments', data: fourAssignments })
    await user.type(await screen.findByLabelText('Search by title'), 'history')

    expect(screen.getByText('No assignments match these filters')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(screen.getByLabelText('Search by title')).toHaveValue('')
  })

  it('says there is nothing left to do when every assignment is done', async () => {
    const allDone = {
      subjects: [subject()],
      assignments: fourAssignments.assignments.map((item) => ({ ...item, status: 'done' })),
    }
    renderApp({ route: '/assignments', data: allDone })
    expect(await screen.findByText('Nothing left to do')).toBeInTheDocument()
  })

  it('asks for a subject first when the planner is empty', async () => {
    renderApp({ route: '/assignments', data: { subjects: [], assignments: [] } })
    expect(await screen.findByText('Start by adding a subject')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '+ Add your first subject' })).toHaveAttribute('href', '/subjects/new')
  })
})

describe('Loading', () => {
  it('shows the error and lets the user try again', async () => {
    const storage = createMemoryStorage()
    const api = createLocalApi({ getStorage: () => storage, seedUrl: '/api/seed.json' })
    vi.spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(
        jsonResponse({
          subjects: fourAssignments.subjects,
          assignments: fourAssignments.assignments.map(({ deadline: _deadline, ...item }) => ({
            ...item,
            dueInDays: 1,
          })),
        }),
      )
    const { user } = renderApp({ route: '/assignments', api })

    expect(await screen.findByRole('alert')).toHaveTextContent('Cannot reach the server')
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { name: 'Assignments' })).toBeInTheDocument()
  })

  it('shows a loading message while data is on its way', () => {
    const api = { loadAll: () => new Promise(() => {}) }
    renderApp({ route: '/assignments', api })
    expect(screen.getByText('Loading your planner…')).toBeInTheDocument()
  })
})

describe('Subject form', () => {
  it('shows errors next to the fields and does not save invalid data', async () => {
    const { user, storage } = renderApp({ route: '/subjects/new', data: { subjects: [], assignments: [] } })
    await user.type(await screen.findByLabelText(/Credits/), 'abc')
    await user.click(screen.getByRole('button', { name: 'Add subject' }))

    const name = screen.getByLabelText(/Subject name/)
    expect(name).toHaveAccessibleDescription('Subject name is required.')
    expect(name).toHaveFocus()
    expect(screen.getByLabelText(/Credits/)).toHaveAccessibleDescription(
      'A whole number from 1 to 30. Credits must be a number, for example 2.',
    )
    expect(JSON.parse(storage.getItem('study-planner/v1')).subjects).toEqual([])
  })

  it('saves only once when the form is sent twice quickly', async () => {
    const { user, storage } = renderApp({ route: '/subjects/new', data: { subjects: [], assignments: [] } })
    await user.type(await screen.findByLabelText(/Subject name/), 'Databases')
    await user.type(screen.getByLabelText(/Credits/), '4')
    const form = screen.getByRole('form', { name: 'Subject' })

    await act(async () => {
      form.requestSubmit()
      form.requestSubmit()
    })

    await screen.findByRole('heading', { level: 1, name: 'Databases' })
    expect(JSON.parse(storage.getItem('study-planner/v1')).subjects).toHaveLength(1)
  })

  it('goes back to the previous page when the user cancels', async () => {
    const { user } = renderApp({ history: ['/subjects/math', '/subjects/math/edit'], data: fourAssignments })
    await user.click(await screen.findByRole('button', { name: 'Cancel' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Calculus II' })).toBeInTheDocument()
  })

  it('adds a subject and opens its page', async () => {
    const { user } = renderApp({ route: '/subjects/new', data: { subjects: [], assignments: [] } })
    await user.type(await screen.findByLabelText(/Subject name/), 'Databases')
    await user.type(screen.getByLabelText(/Credits/), '4')
    await user.click(screen.getByRole('button', { name: 'Add subject' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Databases' })).toBeInTheDocument()
    expect(screen.getByText('No assignments in this subject yet')).toBeInTheDocument()
  })
})

describe('Assignments CRUD', () => {
  it('adds an assignment from a subject page', async () => {
    const { user } = renderApp({ route: '/subjects/math', data: { subjects: [subject()], assignments: [] } })
    await user.click(await screen.findByRole('link', { name: '+ New assignment' }))

    expect(screen.getByLabelText(/Subject/)).toHaveValue('math')
    await user.type(screen.getByLabelText(/Title/), 'Problem set 9')
    await user.type(screen.getByLabelText(/Deadline/), '2026-12-20')
    await user.click(screen.getByRole('button', { name: 'Add assignment' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Calculus II' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Problem set 9' })).toBeInTheDocument()
    expect(screen.getByText('Due in 4 days')).toBeInTheDocument()
  })

  it('keeps an edit after the page is reloaded', async () => {
    const storage = createMemoryStorage(fourAssignments)
    const first = renderApp({ route: '/assignments/4/edit', storage })
    const title = await screen.findByLabelText(/Title/)
    await first.user.clear(title)
    await first.user.type(title, 'Final project')
    await first.user.click(screen.getByRole('button', { name: 'Save changes' }))
    await screen.findByRole('heading', { name: 'Assignments' })
    first.unmount()

    renderApp({ route: '/assignments', storage })
    expect(await screen.findByRole('link', { name: 'Final project' })).toBeInTheDocument()
  })

  it('deletes an assignment after confirmation', async () => {
    const { user } = renderApp({ route: '/assignments/3/edit', data: fourAssignments })
    await user.click(await screen.findByRole('button', { name: 'Delete assignment' }))
    await user.click(screen.getByRole('button', { name: 'Yes, delete assignment' }))

    await screen.findByRole('heading', { name: 'Assignments' })
    expect(screen.queryByRole('link', { name: 'Quiz' })).not.toBeInTheDocument()
    expect(screen.getByText('2 of 3 assignments done')).toBeInTheDocument()
  })

  it('deletes a subject together with its assignments', async () => {
    const { user } = renderApp({ route: '/subjects/math', data: fourAssignments })
    await user.click(await screen.findByRole('button', { name: 'Delete subject' }))
    expect(screen.getByText('Delete "Calculus II" and its 4 assignments?')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Yes, delete subject' }))

    expect(await screen.findByText('No subjects yet')).toBeInTheDocument()
  })

  it('shows a clear message for a subject that does not exist', async () => {
    renderApp({ route: '/subjects/unknown', data: fourAssignments })
    expect(await screen.findByText('We could not find this subject')).toBeInTheDocument()
  })
})

describe('Keyboard and screen reader', () => {
  it('moves focus to the new page title after opening a page', async () => {
    const { user } = renderApp({ route: '/assignments', data: fourAssignments })
    await user.click(await screen.findByRole('link', { name: 'Subjects' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Subjects' })).toHaveFocus()
  })

  it('keeps focus where it is when only a filter changes', async () => {
    const { user } = renderApp({ route: '/assignments', data: fourAssignments })
    const overdue = await screen.findByRole('radio', { name: /Overdue/ })
    await user.click(overdue)
    expect(overdue).toHaveFocus()
  })
})

describe('Damaged data', () => {
  it('offers a backup and a fresh start instead of a blank page', async () => {
    const storage = createMemoryStorage()
    storage.setItem('study-planner/v1', '{"subjects": [], "assignments": [{"id": "x"}]}')
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ subjects: [subject()], assignments: [{ ...assignment({ title: 'Demo task' }), dueInDays: 2 }] }),
    )
    const { user } = renderApp({ route: '/assignments', storage })

    expect(await screen.findByRole('alert')).toHaveTextContent('damaged')
    expect(screen.getByRole('button', { name: 'Download a copy of the saved data' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Start over' }))
    await user.click(screen.getByRole('button', { name: 'Yes, start over' }))

    expect(await screen.findByRole('link', { name: 'Demo task' })).toBeInTheDocument()
  })
})

describe('Changes from another tab or device', () => {
  function changeInOtherTab(storage, change) {
    const data = JSON.parse(storage.getItem('study-planner/v1'))
    change(data)
    storage.setItem('study-planner/v1', JSON.stringify(data))
  }

  it('does not overwrite a newer change and lets the user load the latest version', async () => {
    const storage = createMemoryStorage(fourAssignments)
    const { user } = renderApp({ route: '/assignments/4/edit', storage })
    const title = await screen.findByLabelText(/Title/)
    changeInOtherTab(storage, (data) => Object.assign(data.assignments[3], { title: 'Changed elsewhere', version: 1 }))

    await user.clear(title)
    await user.type(title, 'My change')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText(/changed in another tab or on another device/)).toBeInTheDocument()
    expect(JSON.parse(storage.getItem('study-planner/v1')).assignments[3].title).toBe('Changed elsewhere')

    await user.click(screen.getByRole('button', { name: 'Load the latest version' }))
    expect(screen.getByLabelText(/Title/)).toHaveValue('Changed elsewhere')
    await user.clear(screen.getByLabelText(/Title/))
    await user.type(screen.getByLabelText(/Title/), 'My change')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    await screen.findByRole('heading', { name: 'Assignments' })
    expect(JSON.parse(storage.getItem('study-planner/v1')).assignments[3].title).toBe('My change')
  })

  it('says so when the item was deleted elsewhere', async () => {
    const storage = createMemoryStorage(fourAssignments)
    const { user } = renderApp({ route: '/assignments/4/edit', storage })
    await screen.findByLabelText(/Title/)
    changeInOtherTab(storage, (data) => data.assignments.pop())

    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('We could not find this assignment')).toBeInTheDocument()
  })

  it('shows changes from another tab without a reload', async () => {
    const storage = createMemoryStorage(fourAssignments)
    renderApp({ route: '/assignments', storage })
    await screen.findByRole('link', { name: 'Project' })
    changeInOtherTab(storage, (data) => Object.assign(data.assignments[3], { title: 'Renamed elsewhere', version: 1 }))

    act(() => window.dispatchEvent(new StorageEvent('storage', { key: 'study-planner/v1' })))
    expect(await screen.findByRole('link', { name: 'Renamed elsewhere' })).toBeInTheDocument()
  })
})

describe('Saving errors', () => {
  it('keeps the form open and explains when saving fails', async () => {
    const storage = createMemoryStorage(fourAssignments)
    const api = createLocalApi({ getStorage: () => storage, seedUrl: '' })
    api.update = vi.fn().mockRejectedValue(new Error('Cannot reach the server.'))
    const { user } = renderApp({ route: '/assignments/4/edit', api })

    await user.click(await screen.findByRole('button', { name: 'Save changes' }))
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Cannot reach the server.'))
    expect(screen.getByRole('heading', { name: 'Edit assignment' })).toBeInTheDocument()
  })
})
