import { useState } from 'react'

export default function SessionLog({ scans, activeScan, onScanSelect }) {
  const [expanded, setExpanded] = useState(false)

  if (!scans.length) return null

  return (
    <div className="bg-[#141417] border border-[#1E1E24] rounded-lg">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-4 py-2.5 flex items-center justify-between text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
      >
        <span className="flex items-center gap-2">
          <span className="text-xs">📋</span>
          <span>Scan Sessions ({scans.length})</span>
        </span>
        <span className={`transition-transform ${expanded ? 'rotate-180' : ''}`}>▾</span>
      </button>

      {expanded && (
        <div className="border-t border-[#1E1E24] px-4 py-2 space-y-1 max-h-48 overflow-y-auto">
          <button
            onClick={() => onScanSelect(null)}
            className={`w-full text-left px-2 py-1.5 rounded text-xs transition-colors ${
              !activeScan ? 'bg-blue-500/10 text-blue-400' : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#1E1E24]'
            }`}
          >
            All Scans
          </button>
          {scans.map(scan => {
            const date = new Date(scan.timestamp)
            const formatted = date.toLocaleString('en-US', {
              month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            })
            return (
              <button
                key={scan.id}
                onClick={() => onScanSelect(scan.id)}
                className={`w-full text-left px-2 py-1.5 rounded text-xs flex justify-between transition-colors ${
                  activeScan === scan.id
                    ? 'bg-blue-500/10 text-blue-400'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#1E1E24]'
                }`}
              >
                <span>{formatted}</span>
                <span className="font-mono">{scan.total} jobs</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
