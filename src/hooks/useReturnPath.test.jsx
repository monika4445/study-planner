import { act, render } from '@testing-library/react'
import { useEffect } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom'
import { useGoBack } from './useReturnPath.js'

const handles = {}

function Probe() {
  const navigate = useNavigate()
  const goBack = useGoBack('/fallback')
  useEffect(() => {
    handles.navigate = navigate
    handles.goBack = goBack
  })
  return null
}

function renderInBrowserHistory() {
  render(
    <BrowserRouter>
      <Routes>
        <Route path="*" element={<Probe />} />
      </Routes>
    </BrowserRouter>,
  )
}

afterEach(() => {
  window.history.replaceState(null, '', '/')
})

describe('useGoBack', () => {
  it('goes to the fallback page when the app has no earlier page in this tab', () => {
    window.history.replaceState(null, '', '/start')
    renderInBrowserHistory()
    act(() => handles.navigate('/created', { replace: true }))
    act(() => handles.goBack())
    expect(window.location.pathname).toBe('/fallback')
  })

  it('goes back one step when the user came from another page of the app', async () => {
    window.history.replaceState(null, '', '/list')
    renderInBrowserHistory()
    act(() => handles.navigate('/edit'))
    await act(async () => {
      handles.goBack()
      await new Promise((resolve) => window.addEventListener('popstate', resolve, { once: true }))
    })
    expect(window.location.pathname).toBe('/list')
  })
})
