export function deduplicateJobs(jobs) {
  const seen = new Map()

  for (const job of jobs) {
    const key = job.id
    if (!seen.has(key)) {
      seen.set(key, job)
    } else {
      const existing = seen.get(key)
      const existingDate = new Date(existing.date_posted || 0)
      const newDate = new Date(job.date_posted || 0)
      if (newDate > existingDate) {
        seen.set(key, job)
      }
    }
  }

  return Array.from(seen.values())
}

export function generateJobId(company, role, location) {
  const str = `${company}-${role}-${location}`.toLowerCase().replace(/[^a-z0-9]/g, '-')
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash).toString(36)
}
