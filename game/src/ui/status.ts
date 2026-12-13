import { num } from '../state.svelte'
import { pct, pulse, ui } from './dom'
import { pushDelta } from './log'

type Stats = { hp: number; qi: number; st: number }

/** 上一次提示时的数值，用来算〔气血 -3〕这样的变化。 */
let lastStats: Stats = { hp: 42, qi: 3, st: 6 }

function currentStats(): Stats {
  return { hp: num('hp'), qi: num('qi'), st: num('st') }
}

/** 以当前数值为起点重新计算变化（开局、读档时）。 */
export function resetStatsBaseline(): void {
  lastStats = currentStats()
}

/** 天数取剧本里的 day；序章时为 0，也显示成第 1 日。 */
export function dayLabel(): string {
  const day = num('day')
  return day <= 1 ? '第 1 日' : `第 ${day} 日`
}

export function renderStatus(): void {
  const hp = num('hp'), maxhp = num('maxhp') || 42
  const qi = num('qi'), maxqi = num('maxqi') || 10
  const st = num('st'), maxst = num('maxst') || 10
  ui.barHp.style.width = pct(hp, maxhp)
  ui.barQi.style.width = pct(qi, maxqi)
  ui.barSt.style.width = pct(st, maxst)
  ui.day.textContent = dayLabel()
}

/** 有数值变化就在行记里写一行，并让对应状态条闪一下。 */
export function announceDelta(): void {
  const cur = currentStats()
  const diffs: [string, number, HTMLElement][] = [
    ['气血', cur.hp - lastStats.hp, ui.barHp],
    ['内息', cur.qi - lastStats.qi, ui.barQi],
    ['体力', cur.st - lastStats.st, ui.barSt]
  ]
  const parts: string[] = []
  let bad = false
  for (const [name, d, bar] of diffs) {
    if (d === 0) continue
    parts.push(`${name} ${d > 0 ? '+' : ''}${d}`)
    if (d < 0) bad = true
    pulse(bar)
  }
  if (parts.length) pushDelta(parts.join(' · '), bad)
  lastStats = cur
}
