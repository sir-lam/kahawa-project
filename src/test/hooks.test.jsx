import { act, renderHook, waitFor } from '@testing-library/react'
import { vi } from 'vitest'
import { useDebounce } from '../hooks/useDebounce'
import { useProductSearch } from '../hooks/useProductSearch'
import { useStore } from '../context/StoreContext'
import { sampleProducts } from './testUtils'

describe('custom hooks', () => {
  it('useDebounce only updates after the delay', () => {
    vi.useFakeTimers()
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 300), { initialProps: { v: 'a' } })
    rerender({ v: 'ab' })
    expect(result.current).toBe('a')
    act(() => vi.advanceTimersByTime(300))
    expect(result.current).toBe('ab')
    vi.useRealTimers()
  })

  it('useProductSearch matches on name, origin or tasting notes', async () => {
    const { result, rerender } = renderHook(({ q }) => useProductSearch(sampleProducts, q, [], 0), {
      initialProps: { q: '' },
    })
    expect(result.current.results).toHaveLength(3)

    rerender({ q: 'nyeri' })
    await waitFor(() => expect(result.current.results.map((p) => p.name)).toEqual(['Nyeri Peaberry']))

    rerender({ q: 'cocoa' })
    await waitFor(() => expect(result.current.results.map((p) => p.name)).toEqual(['Mt. Elgon Espresso']))
  })

  it('useProductSearch filters by selected origins', () => {
    const origins = ['Bungoma', 'Nyeri']
    const { result } = renderHook(() => useProductSearch(sampleProducts, '', origins, 0))
    expect(result.current.results.map((p) => p.name)).toEqual(['Nyeri Peaberry', 'Mt. Elgon Espresso'])
  })

  it('useStore throws outside StoreProvider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    let caught
    try {
      renderHook(() => useStore())
    } catch (e) {
      caught = e
    }
    expect(caught?.message).toMatch(/StoreProvider/)
  })
})
