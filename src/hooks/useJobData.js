import { useState, useEffect } from 'react'
import { deduplicateJobs } from '../utils/dedup'

export function useJobData() {
  const [jobs, setJobs] = useState([])
  const [scans, setScans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        const indexRes = await fetch('/data/index.json')
        if (!indexRes.ok) throw new Error('Failed to load index.json')
        const index = await indexRes.json()

        const scanFiles = index.scans || []
        const scanResults = []
        const allJobs = []

        for (const scanFile of scanFiles) {
          try {
            const res = await fetch(`/data/${scanFile}`)
            if (!res.ok) continue
            const data = await res.json()
            scanResults.push({
              id: data.scan_id,
              timestamp: data.timestamp,
              total: data.total_jobs,
              filename: scanFile
            })
            if (data.jobs) {
              allJobs.push(...data.jobs.map(j => ({ ...j, _scan: data.scan_id })))
            }
          } catch {
            // skip failed scans
          }
        }

        const dedupedJobs = deduplicateJobs(allJobs)
        setJobs(dedupedJobs)
        setScans(scanResults.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)))

        if (scanResults.length > 0) {
          setLastUpdated(scanResults[0].timestamp)
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  return { jobs, scans, loading, error, lastUpdated }
}
