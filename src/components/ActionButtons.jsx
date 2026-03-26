import PipelineTracker from './PipelineTracker'
import { useJobTracker } from '../hooks/useLocalStorage'

export default function ActionButtons({ jobId }) {
  const {
    tracker,
    toggleBookmark,
    toggleConnection,
    markApplied,
    unApply,
    setResponse,
    setInterview,
    clearInterview
  } = useJobTracker(jobId)

  return (
    <div className="flex items-center gap-1.5">
      <PipelineTracker
        tracker={tracker}
        onApply={markApplied}
        onUnApply={unApply}
        onResponse={setResponse}
        onInterview={setInterview}
        onClearInterview={clearInterview}
      />
      <div className="flex items-center gap-0.5 ml-1 border-l border-[#1E1E24] pl-1.5">
        <button
          onClick={toggleBookmark}
          className={`p-1 rounded transition-colors ${
            tracker.bookmarked
              ? 'text-amber-400 bg-amber-500/10'
              : 'text-zinc-600 hover:text-amber-400'
          }`}
          title={tracker.bookmarked ? 'Remove bookmark' : 'Bookmark'}
        >
          ⭐
        </button>
        <button
          onClick={toggleConnection}
          className={`p-1 rounded transition-colors ${
            tracker.my_connection
              ? 'text-blue-400 bg-blue-500/10'
              : 'text-zinc-600 hover:text-blue-400'
          }`}
          title={tracker.my_connection ? 'Remove connection' : 'I have a connection'}
        >
          🤝
        </button>
      </div>
    </div>
  )
}
