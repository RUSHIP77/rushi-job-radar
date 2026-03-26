import { useMemo, useState, useCallback } from 'react'
import { getJobTracker, useTrackerUpdateListener } from '../hooks/useLocalStorage'

function StatCard({ label, value, color = 'text-white', sub = null }) {
  return (
    <div className="bg-[#141417] border border-[#1E1E24] rounded-lg p-3 min-w-0">
      <div className={`text-2xl font-mono font-bold ${color}`}>{value}</div>
      <div className="text-xs text-[#71717A] mt-1 truncate">{label}</div>
      {sub && <div className="text-[10px] text-[#71717A] mt-0.5 truncate">{sub}</div>}
    </div>
  )
}

export default function StatsPanel({ jobs, filteredCount }) {
  const [updateTick, setUpdateTick] = useState(0)
  useTrackerUpdateListener(useCallback(() => setUpdateTick(t => t + 1), []))

  const stats = useMemo(() => {
    void updateTick // dependency to trigger recalc
    const trackers = jobs.map(j => ({ job: j, tracker: getJobTracker(j.id) }))

    const newJobs = jobs.filter(j => j.freshness_category === '24h').length
    const optFriendly = jobs.filter(j => j.opt_status === 'opt_friendly' || j.opt_status === 'known_sponsor').length
    const lowComp = jobs.filter(j => j.applicants && j.applicants.includes('< 25')).length
    const bookmarked = trackers.filter(t => t.tracker.bookmarked).length

    const applied = trackers.filter(t => t.tracker.pipeline.applied.status).length
    const waiting = trackers.filter(t => t.tracker.pipeline.response.status === 'waiting').length
    const gotResponse = trackers.filter(t => t.tracker.pipeline.response.status === 'yes').length
    const rejected = trackers.filter(t => t.tracker.pipeline.response.status === 'rejected').length
    const interviews = trackers.filter(t => t.tracker.pipeline.interview.status)

    let nextInterview = null
    if (interviews.length > 0) {
      const upcoming = interviews
        .map(t => t.tracker.pipeline.interview.date)
        .filter(Boolean)
        .sort()
      if (upcoming.length > 0) nextInterview = upcoming[0]
    }

    const byLocation = {}
    const byOpt = {}
    const byFreshness = {}
    const bySource = {}

    jobs.forEach(j => {
      byLocation[j.location] = (byLocation[j.location] || 0) + 1
      byOpt[j.opt_status] = (byOpt[j.opt_status] || 0) + 1
      byFreshness[j.freshness_category] = (byFreshness[j.freshness_category] || 0) + 1
      bySource[j.source] = (bySource[j.source] || 0) + 1
    })

    return {
      total: jobs.length, newJobs, optFriendly, lowComp, bookmarked,
      applied, waiting, gotResponse, rejected,
      interviewCount: interviews.length, nextInterview,
      byLocation, byOpt, byFreshness, bySource
    }
  }, [jobs])

  return (
    <div className="space-y-3">
      {/* Main stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-11 gap-2">
        <StatCard label="Total Jobs" value={stats.total} />
        <StatCard label="New < 24hrs" value={stats.newJobs} color="text-amber-400" />
        <StatCard label="OPT / Sponsor" value={stats.optFriendly} color="text-blue-400" />
        <StatCard label="Low Comp (< 25)" value={stats.lowComp} color="text-green-400" />
        <StatCard label="Showing" value={filteredCount} color="text-zinc-300" />
        <StatCard label="Applied" value={stats.applied} color="text-green-400" />
        <StatCard label="Waiting" value={stats.waiting} color="text-zinc-400" />
        <StatCard label="Got Response" value={stats.gotResponse} color="text-green-400" />
        <StatCard label="Rejected" value={stats.rejected} color="text-red-400" />
        <StatCard
          label="Interviews"
          value={stats.interviewCount}
          color="text-blue-400"
          sub={stats.nextInterview ? `Next: ${stats.nextInterview}` : null}
        />
        <StatCard label="Bookmarked" value={stats.bookmarked} color="text-amber-400" />
      </div>

      {/* Mini breakdowns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <MiniBreakdown title="By Location" data={stats.byLocation} />
        <MiniBreakdown title="By OPT Status" data={stats.byOpt} labelMap={{
          opt_friendly: 'OPT Friendly', known_sponsor: 'Known Sponsor',
          no_sponsorship: 'No Sponsor', not_mentioned: 'Not Mentioned'
        }} />
        <MiniBreakdown title="By Freshness" data={stats.byFreshness} />
        <MiniBreakdown title="By Source" data={stats.bySource} />
      </div>
    </div>
  )
}

function MiniBreakdown({ title, data, labelMap = {} }) {
  const sorted = Object.entries(data).sort((a, b) => b[1] - a[1])
  return (
    <div className="bg-[#141417] border border-[#1E1E24] rounded-lg p-2.5">
      <div className="text-[10px] text-[#71717A] uppercase tracking-wider mb-1.5 font-medium">{title}</div>
      <div className="space-y-0.5">
        {sorted.slice(0, 5).map(([key, count]) => (
          <div key={key} className="flex justify-between text-xs">
            <span className="text-zinc-400 truncate mr-2">{labelMap[key] || key}</span>
            <span className="text-zinc-300 font-mono">{count}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
