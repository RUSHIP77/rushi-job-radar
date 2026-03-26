import { useState, useRef, useEffect } from 'react'
import { APPLICATION_METHODS } from '../utils/constants'

function Popover({ children, isOpen, onClose, anchorRef }) {
  const popoverRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return
    function handleClick(e) {
      if (popoverRef.current && !popoverRef.current.contains(e.target) &&
          anchorRef.current && !anchorRef.current.contains(e.target)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [isOpen, onClose, anchorRef])

  if (!isOpen) return null

  return (
    <div
      ref={popoverRef}
      className="absolute z-50 top-full left-0 mt-1 bg-[#1A1A1F] border border-[#2E2E36] rounded-lg shadow-xl p-3 min-w-[200px]"
    >
      {children}
    </div>
  )
}

export default function PipelineTracker({ tracker, onApply, onUnApply, onResponse, onInterview, onClearInterview }) {
  const [showApplyPopover, setShowApplyPopover] = useState(false)
  const [method, setMethod] = useState('')
  const [applyDate, setApplyDate] = useState(new Date().toISOString().split('T')[0])
  const [interviewDate, setInterviewDate] = useState('')
  const [interviewNotes, setInterviewNotes] = useState('')
  const [showInterviewForm, setShowInterviewForm] = useState(false)
  const applyRef = useRef(null)

  const pipeline = tracker.pipeline
  const isApplied = pipeline.applied.status
  const responseStatus = pipeline.response.status
  const hasInterview = pipeline.interview.status

  const handleApplySubmit = () => {
    if (!method) return
    onApply(method, applyDate)
    setShowApplyPopover(false)
    setMethod('')
  }

  const handleInterviewSubmit = () => {
    if (!interviewDate) return
    onInterview(interviewDate, interviewNotes)
    setShowInterviewForm(false)
    setInterviewDate('')
    setInterviewNotes('')
  }

  return (
    <div className="flex items-center gap-1 text-xs relative">
      {/* Stage 1: Applied */}
      <div className="relative" ref={applyRef}>
        {!isApplied ? (
          <button
            onClick={() => setShowApplyPopover(true)}
            className="px-2 py-1 rounded bg-[#1E1E24] text-zinc-400 hover:text-zinc-200 hover:bg-[#2E2E36] transition-colors whitespace-nowrap"
          >
            Apply
          </button>
        ) : (
          <button
            onClick={() => {
              if (window.confirm('Remove application? This will clear all pipeline data.')) {
                onUnApply()
              }
            }}
            className="px-2 py-1 rounded bg-green-500/10 text-green-400 border border-green-500/20 whitespace-nowrap"
            title={`Applied via ${pipeline.applied.method} on ${pipeline.applied.date}`}
          >
            ✅ {pipeline.applied.date?.slice(5) || 'Applied'}
          </button>
        )}

        <Popover isOpen={showApplyPopover} onClose={() => setShowApplyPopover(false)} anchorRef={applyRef}>
          <div className="space-y-2">
            <div className="text-xs text-zinc-300 font-medium">Mark as Applied</div>
            <select
              value={method}
              onChange={e => setMethod(e.target.value)}
              className="w-full bg-[#0A0A0B] border border-[#2E2E36] rounded px-2 py-1.5 text-xs text-zinc-200"
            >
              <option value="">Select method...</option>
              {APPLICATION_METHODS.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <input
              type="date"
              value={applyDate}
              onChange={e => setApplyDate(e.target.value)}
              className="w-full bg-[#0A0A0B] border border-[#2E2E36] rounded px-2 py-1.5 text-xs text-zinc-200"
            />
            <button
              onClick={handleApplySubmit}
              disabled={!method}
              className="w-full px-2 py-1.5 rounded bg-green-600 text-white text-xs hover:bg-green-500 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Confirm
            </button>
          </div>
        </Popover>
      </div>

      {/* Stage 2: Response */}
      {isApplied && (
        <div className="flex items-center gap-0.5">
          <span className="text-zinc-600 mx-0.5">›</span>
          <button
            onClick={() => onResponse('waiting')}
            className={`px-1.5 py-1 rounded text-[10px] transition-colors ${
              responseStatus === 'waiting' || responseStatus === 'none'
                ? 'bg-zinc-700/30 text-zinc-400 border border-zinc-600/20'
                : 'bg-transparent text-zinc-600 hover:text-zinc-400'
            }`}
            title="Waiting for response"
          >
            ⏳
          </button>
          <button
            onClick={() => onResponse('yes')}
            className={`px-1.5 py-1 rounded text-[10px] transition-colors ${
              responseStatus === 'yes'
                ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                : 'bg-transparent text-zinc-600 hover:text-green-400'
            }`}
            title="Got positive response"
          >
            ✅
          </button>
          <button
            onClick={() => onResponse('rejected')}
            className={`px-1.5 py-1 rounded text-[10px] transition-colors ${
              responseStatus === 'rejected'
                ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                : 'bg-transparent text-zinc-600 hover:text-red-400'
            }`}
            title="Rejected"
          >
            ❌
          </button>
        </div>
      )}

      {/* Stage 3: Interview */}
      {responseStatus === 'yes' && (
        <div className="relative">
          <span className="text-zinc-600 mx-0.5">›</span>
          {!hasInterview ? (
            <button
              onClick={() => setShowInterviewForm(!showInterviewForm)}
              className="px-1.5 py-1 rounded text-[10px] bg-[#1E1E24] text-zinc-400 hover:text-blue-400 transition-colors"
            >
              🗓️ —
            </button>
          ) : (
            <button
              onClick={() => {
                if (window.confirm('Clear interview?')) onClearInterview()
              }}
              className="px-1.5 py-1 rounded text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20"
              title={`${pipeline.interview.date}${pipeline.interview.notes ? ': ' + pipeline.interview.notes : ''}`}
            >
              🗓️ {pipeline.interview.date?.slice(5)}
            </button>
          )}

          {showInterviewForm && !hasInterview && (
            <div className="absolute z-50 top-full right-0 mt-1 bg-[#1A1A1F] border border-[#2E2E36] rounded-lg shadow-xl p-3 min-w-[220px]">
              <div className="space-y-2">
                <div className="text-xs text-zinc-300 font-medium">Schedule Interview</div>
                <input
                  type="date"
                  value={interviewDate}
                  onChange={e => setInterviewDate(e.target.value)}
                  className="w-full bg-[#0A0A0B] border border-[#2E2E36] rounded px-2 py-1.5 text-xs text-zinc-200"
                />
                <input
                  type="text"
                  placeholder="Notes (e.g. Phone screen with HR)"
                  value={interviewNotes}
                  onChange={e => setInterviewNotes(e.target.value)}
                  className="w-full bg-[#0A0A0B] border border-[#2E2E36] rounded px-2 py-1.5 text-xs text-zinc-200 placeholder-zinc-600"
                />
                <button
                  onClick={handleInterviewSubmit}
                  disabled={!interviewDate}
                  className="w-full px-2 py-1.5 rounded bg-blue-600 text-white text-xs hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Confirm
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
