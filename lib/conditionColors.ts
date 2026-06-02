export const COND_COLORS: Record<string, { bg: string; color: string; icon: string }> = {
  'Cardiovascular':    { bg: 'rgba(248,113,113,.12)', color: '#f87171', icon: '❤️' },
  'Metabolic':         { bg: 'rgba(251,146,60,.12)',  color: '#fb923c', icon: '🩸' },
  'Gastrointestinal':  { bg: 'rgba(251,146,60,.12)',  color: '#fb923c', icon: '🟠' },
  'Renal':             { bg: 'rgba(56,189,248,.12)',   color: '#38bdf8', icon: '🫘' },
  'Breast':            { bg: 'rgba(129,140,248,.12)',  color: '#818cf8', icon: '🔵' },
  'Urology':           { bg: 'rgba(251,146,60,.12)',   color: '#fb923c', icon: '💛' },
  'Infectious':        { bg: 'rgba(52,211,153,.12)',   color: '#34d399', icon: '🛡️' },
  'Ortho – Knee':      { bg: 'rgba(56,189,248,.12)',   color: '#38bdf8', icon: '🦵' },
  'Ortho – Spine':     { bg: 'rgba(129,140,248,.12)',  color: '#818cf8', icon: '🦴' },
  'Eye':               { bg: 'rgba(52,211,153,.12)',   color: '#34d399', icon: '👁' },
  'General Practice':  { bg: 'rgba(100,116,139,.12)',  color: '#64748b', icon: '🏥' },
  'Other':             { bg: 'rgba(100,116,139,.12)',  color: '#64748b', icon: '📋' },
}

export function getCond(category: string) {
  return COND_COLORS[category] ?? COND_COLORS['Other']
}
