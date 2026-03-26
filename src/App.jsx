import { useState, useMemo, useCallback } from 'react'
import { useJobData } from './hooks/useJobData'
import { getJobTracker, useTrackerUpdateListener } from './hooks/useLocalStorage'
import StatsPanel from './components/StatsPanel'
import FilterBar from './components/FilterBar'
import JobTable from './components/JobTable'
import SessionLog from './components/SessionLog'

const DEFAULT_FILTERS = {
  search: '',
  location: 'all',
  optStatus: 'all',
  freshness: 'all',
  source: 'all',
  workArrangement: 'all',
  h1bWageLevel: 'all',
  matchScore: 'all',
  pipelineStage: 'all',
  bookmarked: false,
  hasConnection: false,
  scanSession: 'all'
}

function App() {
  const { jobs, scans, loading, error, lastUpdated } = useJobData()
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [trackerTick, setTrackerTick] = useState(0)
  useTrackerUpdateListener(useCallback(() => setTrackerTick(t => t + 1), []))

  const filteredJobs = useMemo(() => {
    void trackerTick // re-filter on tracker changes
    return jobs.filter(job => {
      const tracker = getJobTracker(job.id)

      // Search
      if (filters.search) {
        const q = filters.search.toLowerCase()
        const searchable = `${job.company} ${job.role} ${job.location} ${job.source}`.toLowerCase()
        if (!searchable.includes(q)) return false
      }

      // Dropdowns
      if (filters.location !== 'all' && job.location !== filters.location) return false
      if (filters.optStatus !== 'all' && job.opt_status !== filters.optStatus) return false
      if (filters.freshness !== 'all' && job.freshness_category !== filters.freshness) return false
      if (filters.source !== 'all' && job.source !== filters.source) return false
      if (filters.workArrangement !== 'all' && job.work_arrangement !== filters.workArrangement) return false
      if (filters.h1bWageLevel !== 'all' && job.h1b_wage_level !== filters.h1bWageLevel) return false
      if (filters.matchScore !== 'all' && job.match_score !== filters.matchScore) return false
      if (filters.scanSession !== 'all' && job._scan !== filters.scanSession) return false

      // Toggles
      if (filters.bookmarked && !tracker.bookmarked) return false
      if (filters.hasConnection && !tracker.my_connection) return false

      // Pipeline stage
      if (filters.pipelineStage !== 'all') {
        const p = tracker.pipeline
        switch (filters.pipelineStage) {
          case 'not_applied':
            if (p.applied.status) return false
            break
          case 'applied':
            if (!p.applied.status) return false
            break
          case 'waiting':
            if (p.response.status !== 'waiting') return false
            break
          case 'response_yes':
            if (p.response.status !== 'yes') return false
            break
          case 'rejected':
            if (p.response.status !== 'rejected') return false
            break
          case 'interview':
            if (!p.interview.status) return false
            break
        }
      }

      return true
    })
  }, [jobs, filters])

  const handleScanSelect = useCallback((scanId) => {
    setFilters(f => ({ ...f, scanSession: scanId || 'all' }))
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-pulse">🎯</div>
          <div className="text-zinc-400 text-sm">Loading job data...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <div className="text-red-400 text-sm">{error}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0A0A0B]">
      {/* Header */}
      <header className="border-b border-[#1E1E24] px-4 py-4">
        <div className="max-w-[1800px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <span>🎯</span>
              <span>Rushi Job Radar</span>
            </h1>
            <p className="text-xs text-[#71717A] mt-0.5">Automated OPT-friendly job tracker</p>
          </div>
          <div className="text-right text-xs text-[#71717A]">
            {lastUpdated && (
              <div>
                Last scan: {new Date(lastUpdated).toLocaleString('en-US', {
                  month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                })}
              </div>
            )}
            <div className="font-mono">{jobs.length} jobs tracked</div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-[1800px] mx-auto px-4 py-4 space-y-4">
        <StatsPanel jobs={jobs} filteredCount={filteredJobs.length} />
        <FilterBar filters={filters} setFilters={setFilters} jobs={jobs} scans={scans} />
        <JobTable jobs={filteredJobs} />
        <SessionLog scans={scans} activeScan={filters.scanSession === 'all' ? null : filters.scanSession} onScanSelect={handleScanSelect} />
      </main>
    </div>
  )
}

export default App
