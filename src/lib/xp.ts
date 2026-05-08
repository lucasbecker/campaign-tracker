export const XP_THRESHOLDS: number[] = [
  0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000,
  85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000,
]

export function getLevel(xp: number): number {
  for (let i = XP_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= XP_THRESHOLDS[i]) return i + 1
  }
  return 1
}

export function getXpProgress(xp: number): {
  level: number
  current: number
  needed: number
  percent: number
} {
  const level = getLevel(xp)
  const currentThreshold = XP_THRESHOLDS[level - 1]
  const nextThreshold = XP_THRESHOLDS[level] ?? XP_THRESHOLDS[XP_THRESHOLDS.length - 1]

  if (level === 20) {
    return { level, current: xp - currentThreshold, needed: 0, percent: 100 }
  }

  const current = xp - currentThreshold
  const needed = nextThreshold - currentThreshold
  const percent = Math.min(100, Math.floor((current / needed) * 100))

  return { level, current, needed, percent }
}
