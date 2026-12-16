import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { createLocalApi } from '../api/localApi.js'
import App from '../App.jsx'
import { PlannerProvider } from '../context/PlannerProvider.jsx'
import { createMemoryStorage } from './fixtures.js'

export function renderApp({ route = '/', data, storage = createMemoryStorage(data), api } = {}) {
  const plannerApi = api ?? createLocalApi({ storage, seedUrl: '/api/seed.json' })
  const user = userEvent.setup()
  const view = render(
    <MemoryRouter initialEntries={[route]}>
      <PlannerProvider api={plannerApi}>
        <App />
      </PlannerProvider>
    </MemoryRouter>,
  )
  return { ...view, user, storage }
}
