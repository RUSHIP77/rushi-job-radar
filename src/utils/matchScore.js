export function calculateMatchScore(job) {
  let score = 0
  const reasons = []
  const desc = (job.match_reason || '').toLowerCase()

  if (desc.includes('python') || desc.includes('sql') || desc.includes(' r ') || desc.includes('r,')) {
    score += 2
    reasons.push('Python/SQL/R')
  }
  if (desc.includes('tableau') || desc.includes('power bi') || desc.includes('excel')) {
    score += 2
    reasons.push('Tableau/Power BI/Excel')
  }
  if (desc.includes('0-3') || desc.includes('entry') || desc.includes('junior') || desc.includes('1-2')) {
    score += 1
    reasons.push('Entry-level')
  }
  if (job.opt_status === 'opt_friendly' || job.opt_status === 'known_sponsor') {
    score += 1
    reasons.push('OPT/Sponsor')
  }
  if (job.applicants && job.applicants.includes('< 25')) {
    score += 1
    reasons.push('Low competition')
  }
  if (job.freshness_category === '24h' || job.freshness_category === '1-2d') {
    score += 1
    reasons.push('Fresh posting')
  }
  if (desc.includes('etl') || desc.includes('warehouse') || desc.includes('api') || desc.includes('pipeline')) {
    score += 1
    reasons.push('ETL/Data pipeline')
  }
  if (job.location && (job.location.includes('Chicago') || job.location === 'Remote')) {
    score += 1
    reasons.push('Chicago/Remote')
  }

  let matchScore = 'neutral'
  if (score >= 7) matchScore = 'best'
  else if (score >= 4) matchScore = 'strong'

  return { score, matchScore, reason: reasons.join(', ') }
}

export function getMatchIcon(score) {
  switch (score) {
    case 'best': return '🎯'
    case 'strong': return '⭐'
    default: return '➖'
  }
}

export function getMatchLabel(score) {
  switch (score) {
    case 'best': return 'Best Match'
    case 'strong': return 'Strong'
    default: return 'Neutral'
  }
}
