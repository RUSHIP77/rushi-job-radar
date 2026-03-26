import { useState, useMemo, useCallback } from 'react'
import ActionButtons from './ActionButtons'
import { getJobTracker, useTrackerUpdateListener } from '../hooks/useLocalStorage'
import { getMatchIcon } from '../utils/matchScore'
import { OPT_STATUS_LABELS, OPT_STATUS_COLORS, ITEMS_PER_PAGE } from '../utils/constants'

const COLUMNS = [
  { key: 'index', label: '#', sortable: false, width: 'w-8' },
  { key: 'match_score', label: 'Match', sortable: true, width: 'w-14' },
  { key: 'company', label: 'Company', sortable: true, width: 'w-36' },
  { key: 'role', label: 'Role', sortable: true, width: 'w-44' },
  { key: 'apply_url', label: 'Apply', sortable: false, width: 'w-16' },
  { key: 'salary', label: 'Salary', sortable: true, width: 'w-28' },
  { key: 'location', label: 'Location', sortable: true, width: 'w-28' },
  { key: 'work_arrangement', label: 'WFO/WFH', sortable: true, width: 'w-20' },
  { key: 'opt_status', label: 'OPT Status', sortable: true, width: 'w-28' },
  { key: 'h1b_wage_level', label: 'H-1B', sortable: true, width: 'w-14' },
  { key: 'freshness', label: 'Fresh', sortable: true, width: 'w-20' },
  { key: 'applicants', label: 'Apps', sortable: true, width: 'w-16' },
  { key: 'source', label: 'Source', sortable: true, width: 'w-24' },
  { key: 'actions', label: 'Pipeline + Actions', sortable: false, width: 'w-72' },
]

const MATCH_ORDER = { best: 0, strong: 1, neutral: 2 }
const FRESHNESS_ORDER = { '24h': 0, '1-2d': 1, '2-3d': 2, '3-7d': 3, '7d+': 4 }

function getRowBorderClass(jobId) {
  const tracker = getJobTracker(jobId)
  const p = tracker.pipeline
  if (p.interview.status) return 'border-l-[3px] border-l-blue-500'
  if (p.response.status === 'rejected') return 'border-l-[3px] border-l-red-500 opacity-70'
  if (p.response.status === 'yes') return 'border-l-[3px] border-l-green-500'
  if (p.applied.status) return 'border-l-[3px] border-l-green-500'
  return 'border-l-[3px] border-l-transparent'
}

export default function JobTable({ jobs }) {
  const [sortKey, setSortKey] = useState('freshness_category')
  const [sortDir, setSortDir] = useState('asc')
  const [page, setPage] = useState(0)
  const [, setTrackerTick] = useState(0)
  useTrackerUpdateListener(useCallback(() => setTrackerTick(t => t + 1), []))

  const sortedJobs = useMemo(() => {
    const sorted = [...jobs].sort((a, b) => {
      let aVal = a[sortKey]
      let bVal = b[sortKey]

      if (sortKey === 'match_score') {
        aVal = MATCH_ORDER[aVal] ?? 99
        bVal = MATCH_ORDER[bVal] ?? 99
      } else if (sortKey === 'freshness_category' || sortKey === 'freshness') {
        aVal = FRESHNESS_ORDER[a.freshness_category] ?? 99
        bVal = FRESHNESS_ORDER[b.freshness_category] ?? 99
      } else if (sortKey === 'salary') {
        const parseMin = s => {
          if (!s || s === 'Not listed') return 0
          const match = s.match(/\$?([\d,]+)/)
          return match ? parseInt(match[1].replace(/,/g, '')) : 0
        }
        aVal = parseMin(aVal)
        bVal = parseMin(bVal)
      } else if (sortKey === 'applicants') {
        const parseApps = s => {
          if (!s || s === 'N/A') return 9999
          if (s.includes('< 25')) return 10
          const n = parseInt(s.replace(/[^\d]/g, ''))
          return isNaN(n) ? 9999 : n
        }
        aVal = parseApps(aVal)
        bVal = parseApps(bVal)
      } else {
        aVal = (aVal || '').toString().toLowerCase()
        bVal = (bVal || '').toString().toLowerCase()
      }

      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return sorted
  }, [jobs, sortKey, sortDir])

  const totalPages = Math.ceil(sortedJobs.length / ITEMS_PER_PAGE)
  const pagedJobs = sortedJobs.slice(page * ITEMS_PER_PAGE, (page + 1) * ITEMS_PER_PAGE)

  const handleSort = (key) => {
    if (!COLUMNS.find(c => c.key === key)?.sortable) return
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
    setPage(0)
  }

  return (
    <div>
      <div className="table-wrapper bg-[#141417] border border-[#1E1E24] rounded-lg">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[#1E1E24]">
              {COLUMNS.map(col => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  className={`px-2 py-2.5 text-left text-[10px] text-[#71717A] uppercase tracking-wider font-medium whitespace-nowrap ${
                    col.sortable ? 'cursor-pointer hover:text-zinc-300 select-none' : ''
                  }`}
                >
                  <span className="flex items-center gap-1">
                    {col.label}
                    {col.sortable && sortKey === col.key && (
                      <span className="text-blue-400">{sortDir === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pagedJobs.map((job, idx) => (
              <tr
                key={job.id}
                className={`border-b border-[#1E1E24]/50 hover:bg-[#1A1A1F] transition-colors ${getRowBorderClass(job.id)}`}
              >
                <td className="px-2 py-2 text-zinc-500 font-mono">{page * ITEMS_PER_PAGE + idx + 1}</td>
                <td className="px-2 py-2" title={job.match_reason}>
                  <span className="text-sm">{getMatchIcon(job.match_score)}</span>
                </td>
                <td className="px-2 py-2">
                  <div className="flex items-center gap-1">
                    <span className="text-zinc-200 font-medium truncate max-w-[120px]">{job.company}</span>
                    {job.is_known_h1b_sponsor && (
                      <span className="text-[9px] text-blue-400 bg-blue-400/10 px-1 rounded" title="Known H-1B Sponsor">H1B</span>
                    )}
                  </div>
                </td>
                <td className="px-2 py-2 text-zinc-300 truncate max-w-[160px]" title={job.role}>{job.role}</td>
                <td className="px-2 py-2">
                  <a
                    href={job.apply_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 underline underline-offset-2"
                  >
                    Apply →
                  </a>
                </td>
                <td className="px-2 py-2 text-zinc-300 font-mono whitespace-nowrap">{job.salary || '—'}</td>
                <td className="px-2 py-2 text-zinc-300 whitespace-nowrap">{job.location}</td>
                <td className="px-2 py-2">
                  <WorkBadge type={job.work_arrangement} />
                </td>
                <td className="px-2 py-2">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded border ${OPT_STATUS_COLORS[job.opt_status] || 'text-zinc-400'}`}>
                    {OPT_STATUS_LABELS[job.opt_status] || job.opt_status}
                  </span>
                </td>
                <td className="px-2 py-2 text-zinc-400 font-mono">{job.h1b_wage_level || '—'}</td>
                <td className="px-2 py-2">
                  <FreshnessBadge category={job.freshness_category} label={job.freshness} />
                </td>
                <td className="px-2 py-2 text-zinc-400 font-mono whitespace-nowrap">
                  {job.applicants || 'N/A'}
                  {job.applicants_note && (
                    <span className="text-[9px] text-green-400 ml-1">{job.applicants_note}</span>
                  )}
                </td>
                <td className="px-2 py-2 text-zinc-400">{job.source}</td>
                <td className="px-2 py-2">
                  <ActionButtons jobId={job.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {pagedJobs.length === 0 && (
          <div className="py-12 text-center text-zinc-500">No jobs match your filters</div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-3 text-xs text-zinc-400">
          <span>
            Showing {page * ITEMS_PER_PAGE + 1}–{Math.min((page + 1) * ITEMS_PER_PAGE, sortedJobs.length)} of {sortedJobs.length}
          </span>
          <div className="flex gap-1">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="px-2 py-1 rounded bg-[#1E1E24] hover:bg-[#2E2E36] disabled:opacity-30 disabled:cursor-not-allowed"
            >
              ← Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setPage(i)}
                className={`px-2 py-1 rounded font-mono ${
                  i === page ? 'bg-blue-600 text-white' : 'bg-[#1E1E24] hover:bg-[#2E2E36]'
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="px-2 py-1 rounded bg-[#1E1E24] hover:bg-[#2E2E36] disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function WorkBadge({ type }) {
  const styles = {
    WFH: 'text-green-400 bg-green-400/10',
    Hybrid: 'text-amber-400 bg-amber-400/10',
    WFO: 'text-zinc-400 bg-zinc-400/10',
  }
  return (
    <span className={`text-[10px] px-1.5 py-0.5 rounded ${styles[type] || 'text-zinc-400 bg-zinc-400/10'}`}>
      {type || '—'}
    </span>
  )
}

function FreshnessBadge({ category, label }) {
  const colors = {
    '24h': 'text-green-400 bg-green-400/10',
    '1-2d': 'text-amber-400 bg-amber-400/10',
    '2-3d': 'text-amber-400/70 bg-amber-400/5',
    '3-7d': 'text-zinc-400 bg-zinc-400/10',
    '7d+': 'text-zinc-500 bg-zinc-500/10',
  }
  return (
    <span className={`text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap ${colors[category] || 'text-zinc-400'}`}>
      {label || category}
    </span>
  )
}
