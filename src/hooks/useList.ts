import { useEffect, useRef, useState } from 'react'
import { MockApiError } from '../api/mock-api'

type ListState<T> =
  { status: 'loading' } | { status: 'error'; retryable: boolean } | { status: 'ready'; items: T[] }

export function useList<T>(fetchData: () => Promise<T[]>) {
  const [state, setState] = useState<ListState<T>>({ status: 'loading' })
  const [retryCount, setRetryCount] = useState(0)
  const loadPromiseRef = useRef<Promise<T[]> | null>(null)

  useEffect(() => {
    let isActive = true
    // StrictMode replays effects. Both subscriptions share the same request.
    if (loadPromiseRef.current === null) {
      loadPromiseRef.current = fetchData()
    }
    loadPromiseRef.current.then(
      (items) => {
        if (isActive) setState({ status: 'ready', items })
      },
      (error) => {
        if (!isActive) return
        setState({
          status: 'error',
          retryable: error instanceof MockApiError && error.retryable,
        })
      },
    )
    return () => {
      isActive = false
    }
  }, [fetchData, retryCount])

  function retry() {
    if (state.status !== 'error' || !state.retryable || !loadPromiseRef.current) return
    loadPromiseRef.current = null
    setState({ status: 'loading' })
    setRetryCount((count) => count + 1)
  }

  function updateItems(update: (items: T[]) => T[]) {
    setState((current) =>
      current.status === 'ready' ? { ...current, items: update(current.items) } : current,
    )
  }

  return { state, retry, updateItems }
}
