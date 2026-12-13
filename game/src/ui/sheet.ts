import { ACHIEVEMENTS, ENDINGS } from '../data/achievements'
import { loadMeta } from '../meta'
import { closeModal, openModal, ui } from './dom'

// 通用弹层（#sheetModal），目前用来显示结局与成就；以及性情的说法

/** 隐藏属性只给说法，不给数字。 */
export function qual(v: number): string {
  if (v >= 7) return '很重'
  if (v >= 5) return '明显'
  if (v >= 3) return '有一些'
  return '几乎不计'
}

export function sheetRow(name: string, v: number): string {
  return `<div class="sheet-row"><span>${name}</span><b>${qual(v)}</b></div>`
}

export function closeSheet(): void {
  closeModal(ui.sheetModal)
}

export function openAchievements(): void {
  const meta = loadMeta()
  const endingsHtml = ENDINGS.map(e => {
    const got = meta.endings.includes(e.id)
    return `<div class="ach-row ${got ? 'got' : ''}">
      <div class="ach-head"><span>${got ? e.name : '？？？'}</span><em>${got ? '已达成' : e.implemented ? '未达成' : '未实装'}</em></div>
      <p>${e.desc}</p>
      <p class="ach-reward">奖励：${e.rewards.join('；')}</p>
    </div>`
  }).join('')
  const achHtml = ACHIEVEMENTS.map(a => {
    const got = meta.achievements.includes(a.id)
    return `<div class="ach-row ${got ? 'got' : ''}">
      <div class="ach-head"><span>${got ? a.name : '？？？'}</span><em>${got ? '已达成' : '未达成'}</em></div>
      <p>${a.desc}</p>
    </div>`
  }).join('')
  ui.sheetTitle.textContent = '结局与成就'
  ui.sheetBody.innerHTML = `
    <div class="sheet-sec"><div class="sheet-h">结局</div>${endingsHtml}</div>
    <div class="sheet-sec"><div class="sheet-h">成就</div>${achHtml}</div>
    <p class="sheet-note">结局奖励写在每一条下面；达成后，下一次开局会多一个问题。</p>
  `
  openModal(ui.sheetModal)
}
