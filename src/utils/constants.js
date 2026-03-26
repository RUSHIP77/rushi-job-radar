export const KNOWN_H1B_SPONSORS = new Set([
  'Amazon', 'Microsoft', 'Google', 'Meta', 'Apple', 'Salesforce', 'Oracle', 'IBM',
  'Cisco', 'Adobe', 'Uber', 'Airbnb', 'Netflix', 'Spotify', 'Intuit', 'PayPal',
  'Stripe', 'Snowflake', 'Databricks', 'Palantir', 'Block', 'Twilio', 'Cloudflare',
  'Okta', 'Atlassian', 'JPMorgan Chase', 'Goldman Sachs', 'Capital One', 'Visa Inc',
  'Citi', 'American Express', 'Morgan Stanley', 'Bank of America', 'Wells Fargo',
  'Northern Trust', 'CME Group', 'Discover Financial', 'TransUnion', 'Deloitte',
  'Accenture', 'EY', 'PwC', 'McKinsey', 'BCG', 'Bain', 'Booz Allen Hamilton',
  'ZS Associates', 'UnitedHealth Group', 'Optum', 'Mayo Clinic', 'Abbott', 'Pfizer',
  'Baxter', 'CVS Health', 'Humana', 'Tempus', 'Boeing', 'Caterpillar', 'John Deere',
  'Illinois Tool Works', '3M', 'Honeywell', 'GE', 'General Electric', 'Walmart',
  'Target', 'DoorDash', 'Instacart', 'Wayfair', 'United Airlines', 'Delta',
  'Northwestern University', 'University of Chicago', 'UIC', 'MIT', 'Stanford',
  'Columbia', 'NYU', 'Georgia Tech', 'Citadel', 'Jump Trading', 'DRW',
  'Belvedere Trading', 'Peak6', 'TCS', 'Infosys', 'Wipro', 'Cognizant', 'HCL',
  'Capgemini', 'Tempus AI', 'Allstate', 'CNA Financial', 'Cboe Global Markets',
  'Wolverine Trading', 'Ryan Specialty', 'Molina Healthcare', 'Anthem',
  'Elevance Health', 'Kaiser Permanente', 'Kraft Heinz', 'McDonald\'s',
  'Conagra', 'Mars', 'Ulta Beauty', 'Sprout Social', 'Relativity',
  'ActiveCampaign', 'Groupon', 'Grubhub', 'Peloton', 'Warby Parker',
  'Chewy', 'Costco', 'Southwest Airlines', 'American Airlines',
  'Exelon', 'ComEd', 'NextEra Energy', 'Zillow', 'Redfin', 'CoStar Group',
  'UT Austin', 'University of Washington', 'University of Michigan',
  'DePaul University', 'Loyola University', 'IIT'
])

export const APPLICATION_METHODS = [
  'LinkedIn Easy Apply',
  'Company Website',
  'Referral',
  'Handshake',
  'Other'
]

export const RESPONSE_STATUSES = {
  NONE: 'none',
  WAITING: 'waiting',
  YES: 'yes',
  REJECTED: 'rejected'
}

export const PIPELINE_STAGES = [
  { value: 'all', label: 'All Jobs' },
  { value: 'not_applied', label: 'Not Applied' },
  { value: 'applied', label: 'Applied' },
  { value: 'waiting', label: 'Waiting' },
  { value: 'response_yes', label: 'Got Response' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'interview', label: 'Interview Scheduled' }
]

export const MATCH_ICONS = {
  best: '🎯',
  strong: '⭐',
  neutral: '➖'
}

export const OPT_STATUS_LABELS = {
  opt_friendly: 'OPT Friendly',
  known_sponsor: 'Known Sponsor',
  no_sponsorship: 'No Sponsorship',
  not_mentioned: 'Not Mentioned'
}

export const OPT_STATUS_COLORS = {
  opt_friendly: 'text-green-400 bg-green-400/10 border-green-400/20',
  known_sponsor: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  no_sponsorship: 'text-red-400 bg-red-400/10 border-red-400/20',
  not_mentioned: 'text-zinc-400 bg-zinc-400/10 border-zinc-400/20'
}

export const FRESHNESS_ORDER = ['24h', '1-2d', '2-3d', '3-7d', '7d+']

export const ITEMS_PER_PAGE = 50
