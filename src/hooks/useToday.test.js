import { act, renderHook } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { useToday } from './useToday.js'

afterEach(() => {
  vi.useRealTimers()
})

it('moves to the next day at midnight, so deadline labels stay correct', () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-16T23:59:00'))
  const { result } = renderHook(() => useToday())
  expect(result.current).toBe('2026-12-16')

  act(() => vi.advanceTimersByTime(2 * 60 * 1000))
  expect(result.current).toBe('2026-12-17')
})
