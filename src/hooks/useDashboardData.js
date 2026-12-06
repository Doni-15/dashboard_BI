import {
  useState,
  useEffect,
  useCallback,
} from 'react'

import { loadDashboardData } from '../data/loader.js'

function createLoadingState() {
  return {
    status: 'loading',
    data: null,
    error: null,
  }
}

export function useDashboardData() {
  const [state, setState] = useState(
    createLoadingState,
  )

  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const data = await loadDashboardData()

        if (!active) return

        setState({
          status: 'ready',
          data,
          error: null,
        })
      } catch (error) {
        if (!active) return

        setState({
          status: 'error',
          data: null,
          error: error instanceof Error
            ? error
            : new Error(String(error)),
        })
      }
    }

    load()

    return () => {
      active = false
    }
  }, [attempt])

  const retry = useCallback(() => {
    setState(createLoadingState())
    setAttempt(previous => previous + 1)
  }, [])

  return {
    ...state,
    isLoading: state.status === 'loading',
    isReady: state.status === 'ready',
    isError: state.status === 'error',
    retry,
  }
}
