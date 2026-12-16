import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary.jsx'

function Broken() {
  throw new Error('render failed')
}

it('shows a clear message instead of a blank page when a page crashes', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  render(
    <ErrorBoundary>
      <Broken />
    </ErrorBoundary>,
  )
  expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong on this page')
  expect(screen.getByRole('button', { name: 'Reload the page' })).toBeInTheDocument()
})
