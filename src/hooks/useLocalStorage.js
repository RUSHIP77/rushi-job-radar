import { useState, useCallback, useEffect } from 'react'

// Custom event for cross-component reactivity
const TRACKER_UPDATE_EVENT = 'job-tracker-update'

export function dispatchTrackerUpdate() {
  window.dispatchEvent(new Event(TRACKER_UPDATE_EVENT))
}

export function useTrackerUpdateListener(callback) {
  useEffect(() => {
    window.addEventListener(TRACKER_UPDATE_EVENT, callback)
    return () => window.removeEventListener(TRACKER_UPDATE_EVENT, callback)
  }, [callback])
}

export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch {
      return initialValue
    }
  })

  const setValue = useCallback((value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      window.localStorage.setItem(key, JSON.stringify(valueToStore))
      dispatchTrackerUpdate()
    } catch (error) {
      console.error('Error saving to localStorage:', error)
    }
  }, [key, storedValue])

  return [storedValue, setValue]
}

const DEFAULT_TRACKER = {
  bookmarked: false,
  my_connection: false,
  pipeline: {
    applied: { status: false, method: null, date: null },
    response: { status: 'none', date: null },
    interview: { status: false, date: null, notes: '' }
  }
}

export function useJobTracker(jobId) {
  const key = `job-tracker-${jobId}`
  const [tracker, setTracker] = useLocalStorage(key, DEFAULT_TRACKER)

  const toggleBookmark = useCallback(() => {
    setTracker(prev => ({ ...prev, bookmarked: !prev.bookmarked }))
  }, [setTracker])

  const toggleConnection = useCallback(() => {
    setTracker(prev => ({ ...prev, my_connection: !prev.my_connection }))
  }, [setTracker])

  const markApplied = useCallback((method, date = new Date().toISOString().split('T')[0]) => {
    setTracker(prev => ({
      ...prev,
      pipeline: {
        ...prev.pipeline,
        applied: { status: true, method, date },
        response: prev.pipeline.response.status === 'none'
          ? { status: 'waiting', date: null }
          : prev.pipeline.response
      }
    }))
  }, [setTracker])

  const unApply = useCallback(() => {
    setTracker(prev => ({
      ...prev,
      pipeline: {
        applied: { status: false, method: null, date: null },
        response: { status: 'none', date: null },
        interview: { status: false, date: null, notes: '' }
      }
    }))
  }, [setTracker])

  const setResponse = useCallback((status) => {
    setTracker(prev => ({
      ...prev,
      pipeline: {
        ...prev.pipeline,
        response: { status, date: new Date().toISOString().split('T')[0] },
        interview: status !== 'yes'
          ? { status: false, date: null, notes: '' }
          : prev.pipeline.interview
      }
    }))
  }, [setTracker])

  const setInterview = useCallback((date, notes = '') => {
    setTracker(prev => ({
      ...prev,
      pipeline: {
        ...prev.pipeline,
        interview: { status: true, date, notes }
      }
    }))
  }, [setTracker])

  const clearInterview = useCallback(() => {
    setTracker(prev => ({
      ...prev,
      pipeline: {
        ...prev.pipeline,
        interview: { status: false, date: null, notes: '' }
      }
    }))
  }, [setTracker])

  return {
    tracker,
    toggleBookmark,
    toggleConnection,
    markApplied,
    unApply,
    setResponse,
    setInterview,
    clearInterview
  }
}

export function getJobTracker(jobId) {
  try {
    const item = window.localStorage.getItem(`job-tracker-${jobId}`)
    return item ? JSON.parse(item) : DEFAULT_TRACKER
  } catch {
    return DEFAULT_TRACKER
  }
}
