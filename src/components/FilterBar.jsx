import { useMemo } from 'react'
import { PIPELINE_STAGES } from '../utils/constants'

function SelectFilter({ label, value, onChange, options }) {
  return (
    <div className="min-w-0">
      <label className="block text-[10px] text-[#71717A] uppercase tracking-wider mb-1">{label}</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full bg-[#141417] border border-[#1E1E24] rounded px-2 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-blue-500 appearance-none cursor-pointer"
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  )
}

export default function FilterBar({ filters, setFilters, jobs, scans }) {
  const activeCount = useMemo(() => {
    let count = 0
    if (filters.search) count++
    if (filters.location !== 'all') count++
    if (filters.optStatus !== 'all') count++
    if (filters.freshness !== 'all') count++
    if (filters.source !== 'all') count++
    if (filters.workArrangement !== 'all') count++
    if (filters.h1bWageLevel !== 'all') count++
    if (filters.matchScore !== 'all') count++
    if (filters.pipelineStage !== 'all') count++
    if (filters.bookmarked) count++
    if (filters.hasConnection) count++
    if (filters.scanSession !== 'all') count++
    return count
  }, [filters])

  const locations = useMemo(() => {
    const locs = [...new Set(jobs.map(j => j.location))].sort()
    return [{ value: 'all', label: 'All Locations' }, ...locs.map(l => ({ value: l, label: l }))]
  }, [jobs])

  const sources = useMemo(() => {
    const srcs = [...new Set(jobs.map(j => j.source))].sort()
    return [{ value: 'all', label: 'All Sources' }, ...srcs.map(s => ({ value: s, label: s }))]
  }, [jobs])

  const scanOptions = useMemo(() => {
    return [
      { value: 'all', label: 'All Scans' },
      ...scans.map(s => {
        const d = new Date(s.timestamp)
        return { value: s.id, label: `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` }
      })
    ]
  }, [scans])

  const clearAll = () => {
    setFilters({
      search: '', location: 'all', optStatus: 'all', freshness: 'all',
      source: 'all', workArrangement: 'all', h1bWageLevel: 'all',
      matchScore: 'all', pipelineStage: 'all', bookmarked: false,
      hasConnection: false, scanSession: 'all'
    })
  }

  return (
    <div className="bg-[#141417] border border-[#1E1E24] rounded-lg p-3 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-[#71717A] uppercase tracking-wider font-medium">Filters</span>
        {activeCount > 0 && (
          <button
            onClick={clearAll}
            className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
          >
            Clear all
            <span className="bg-blue-500/20 text-blue-400 rounded-full w-4 h-4 flex items-center justify-center text-[10px] font-mono">
              {activeCount}
            </span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
        {/* Search */}
        <div className="col-span-2 sm:col-span-1">
          <label className="block text-[10px] text-[#71717A] uppercase tracking-wider mb-1">Search</label>
          <input
            type="text"
            value={filters.search}
            onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
            placeholder="Company, role..."
            className="w-full bg-[#0A0A0B] border border-[#1E1E24] rounded px-2 py-1.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-blue-500"
          />
        </div>

        <SelectFilter
          label="Location"
          value={filters.location}
          onChange={v => setFilters(f => ({ ...f, location: v }))}
          options={locations}
        />

        <SelectFilter
          label="OPT / Visa"
          value={filters.optStatus}
          onChange={v => setFilters(f => ({ ...f, optStatus: v }))}
          options={[
            { value: 'all', label: 'All Statuses' },
            { value: 'opt_friendly', label: 'OPT Friendly' },
            { value: 'known_sponsor', label: 'Known Sponsor' },
            { value: 'no_sponsorship', label: 'No Sponsorship' },
            { value: 'not_mentioned', label: 'Not Mentioned' }
          ]}
        />

        <SelectFilter
          label="Freshness"
          value={filters.freshness}
          onChange={v => setFilters(f => ({ ...f, freshness: v }))}
          options={[
            { value: 'all', label: 'All' },
            { value: '24h', label: '< 24 hrs' },
            { value: '1-2d', label: '1-2 days' },
            { value: '2-3d', label: '2-3 days' },
            { value: '3-7d', label: '3-7 days' },
            { value: '7d+', label: '7+ days' }
          ]}
        />

        <SelectFilter
          label="Source"
          value={filters.source}
          onChange={v => setFilters(f => ({ ...f, source: v }))}
          options={sources}
        />

        <SelectFilter
          label="Work Type"
          value={filters.workArrangement}
          onChange={v => setFilters(f => ({ ...f, workArrangement: v }))}
          options={[
            { value: 'all', label: 'All' },
            { value: 'WFH', label: 'Remote' },
            { value: 'Hybrid', label: 'Hybrid' },
            { value: 'WFO', label: 'On-site' }
          ]}
        />

        <SelectFilter
          label="H-1B Wage"
          value={filters.h1bWageLevel}
          onChange={v => setFilters(f => ({ ...f, h1bWageLevel: v }))}
          options={[
            { value: 'all', label: 'All Levels' },
            { value: 'I', label: 'Level I' },
            { value: 'II', label: 'Level II' },
            { value: 'III', label: 'Level III' },
            { value: 'IV', label: 'Level IV' }
          ]}
        />

        <SelectFilter
          label="Match"
          value={filters.matchScore}
          onChange={v => setFilters(f => ({ ...f, matchScore: v }))}
          options={[
            { value: 'all', label: 'All' },
            { value: 'best', label: '🎯 Best' },
            { value: 'strong', label: '⭐ Strong' },
            { value: 'neutral', label: '➖ Neutral' }
          ]}
        />

        <SelectFilter
          label="Pipeline"
          value={filters.pipelineStage}
          onChange={v => setFilters(f => ({ ...f, pipelineStage: v }))}
          options={PIPELINE_STAGES}
        />

        <SelectFilter
          label="Scan"
          value={filters.scanSession}
          onChange={v => setFilters(f => ({ ...f, scanSession: v }))}
          options={scanOptions}
        />

        {/* Toggle filters */}
        <div className="flex items-end gap-2">
          <button
            onClick={() => setFilters(f => ({ ...f, bookmarked: !f.bookmarked }))}
            className={`px-2.5 py-1.5 rounded text-xs border transition-colors ${
              filters.bookmarked
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                : 'bg-[#0A0A0B] border-[#1E1E24] text-zinc-500 hover:text-zinc-300'
            }`}
          >
            ⭐
          </button>
          <button
            onClick={() => setFilters(f => ({ ...f, hasConnection: !f.hasConnection }))}
            className={`px-2.5 py-1.5 rounded text-xs border transition-colors ${
              filters.hasConnection
                ? 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                : 'bg-[#0A0A0B] border-[#1E1E24] text-zinc-500 hover:text-zinc-300'
            }`}
          >
            🤝
          </button>
        </div>
      </div>
    </div>
  )
}
