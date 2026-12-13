import { WEAPONS } from '../combat'
import { ACHIEVEMENTS, ENDINGS } from '../data/achievements'
import { ITEMS } from '../data/items'
import { SKILLS } from '../data/skills'
import { consume, equip } from '../inventory'
import { loadMeta } from '../meta'
import { game, inkVar, num } from '../state'
import { closeModal, openModal, toast, ui } from './dom'
import { announceDelta, renderStatus } from './status'

// 人物志弹层（也用来显示结局与成就），以及册·人物页共用的片段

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

function equipRowsHTML(): string {
  const { inventory, equipped } = game
  return inventory.filter(inv => ITEMS[inv.id]?.slot).map(inv => {
    const def = ITEMS[inv.id]
    const active = def.slot === 'weapon' ? equipped.weapon === def.weapon : equipped.armor === def.armorName
    const btn = active ? '' : `<button class="mini" data-equip="${inv.id}">换</button>`
    return `<div class="inv-row"><span>${def.name}${active ? '（已装备）' : ''}</span>${btn}</div>`
  }).join('')
}

function itemRowsHTML(): string {
  return game.inventory.map(inv => {
    const def = ITEMS[inv.id]
    if (!def) return ''
    const useBtn = def.effect ? `<button class="mini" data-use="${inv.id}">用</button>` : ''
    return `<div class="inv-row"><span>${def.name} ×${inv.count}</span>${useBtn}</div>`
  }).join('')
}

/** 给 HTML 片段里的“用”“换”按钮接上事件。 */
export function bindInventoryButtons(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-use]').forEach(btn => {
    btn.addEventListener('click', () => useItem(btn.dataset.use ?? ''))
  })
  root.querySelectorAll<HTMLElement>('[data-equip]').forEach(btn => {
    btn.addEventListener('click', () => equipItem(btn.dataset.equip ?? ''))
  })
}

function equipItem(id: string): void {
  const def = equip(id)
  if (!def) return
  toast(`换上了${def.name}`)
  openSheet()
}

function useItem(id: string): void {
  const def = consume(id)
  if (!def) return
  renderStatus()
  announceDelta()
  toast(`用了${def.name}`)
  openSheet()
}

export function openSheet(): void {
  if (!game.story) return
  const { equipped, money, skills } = game
  const yinji = String(inkVar('yinji') ?? '未定')
  const pin = num('pin') || 2
  const w = WEAPONS[equipped.weapon] ?? WEAPONS.dao
  const echoIron = Boolean(inkVar('echo_iron'))
  const echoOld = Boolean(inkVar('echo_old'))
  const itemRows = game.inventory.length ? itemRowsHTML() : '<p>空着。</p>'
  ui.sheetTitle.textContent = '人物志'
  ui.sheetBody.innerHTML = `
    <div class="sheet-sec">
      <div class="sheet-h">出身</div>
      <p>${yinji} · ${w.name} · ${equipped.armor} · ${pin} 品</p>
    </div>
    <div class="sheet-sec">
      <div class="sheet-h">装备</div>
      <p>兵刃：${WEAPONS[equipped.weapon].name} · 护具：${equipped.armor}</p>
      ${equipRowsHTML()}
    </div>
    <div class="sheet-sec">
      <div class="sheet-h">会的东西</div>
      <p>${skills.map(id => SKILLS[id]?.name).filter(Boolean).join(' · ') || '还没有学什么。'}</p>
    </div>
    <div class="sheet-sec">
      <div class="sheet-h">行囊</div>
      <p>钱 ${money.qian} · 帛 ${money.bo} · 人情 ${money.renqing}</p>
      ${itemRows}
    </div>
    <div class="sheet-sec">
      <div class="sheet-h">性情</div>
      ${sheetRow('恻隐', num('huiyin'))}
      ${sheetRow('猜忌', num('caiji'))}
      ${sheetRow('胆气', num('danqi'))}
      ${sheetRow('世故', num('shigu'))}
      ${sheetRow('信', num('xin'))}
      ${sheetRow('疑', num('yi'))}
      ${sheetRow('执念', num('zhinan'))}
    </div>
    <div class="sheet-sec">
      <div class="sheet-h">记得的事</div>
      <p>${echoIron ? '墙根下那三根铁柱。' : '还没有什么非记住不可的事。'}</p>
      ${echoOld ? '<p>老卒数到七，没停。</p>' : ''}
    </div>
    <p class="sheet-note">这些只是说法，不是数字。</p>
  `
  bindInventoryButtons(ui.sheetBody)
  openModal(ui.sheetModal)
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

/** 册·人物页的内容。 */
export function peopleSummaryHTML(): string {
  const { equipped, money } = game
  const yinji = String(inkVar('yinji') ?? '未定')
  const weaponName = WEAPONS[equipped.weapon]?.name ?? '刀'
  const v = (k: string) => qual(Number(inkVar(k)) || 0)
  const echoIron = Boolean(inkVar('echo_iron'))
  const echoOld = Boolean(inkVar('echo_old'))
  return `
    <div class="sheet-sec"><div class="sheet-h">出身</div><p>${yinji} · ${weaponName} · ${equipped.armor} · ${num('pin') || 2} 品</p></div>
    <div class="sheet-sec"><div class="sheet-h">装备</div>${equipRowsHTML() || '<p>没有可换的。</p>'}</div>
    <div class="sheet-sec"><div class="sheet-h">行囊 · 钱 ${money.qian} · 帛 ${money.bo} · 人情 ${money.renqing}</div>${itemRowsHTML() || '<p>空着。</p>'}</div>
    <div class="sheet-sec"><div class="sheet-h">性情</div>
      <div class="inv-row"><span>恻隐</span><b>${v('huiyin')}</b></div>
      <div class="inv-row"><span>猜忌</span><b>${v('caiji')}</b></div>
      <div class="inv-row"><span>胆气</span><b>${v('danqi')}</b></div>
      <div class="inv-row"><span>世故</span><b>${v('shigu')}</b></div>
      <div class="inv-row"><span>信</span><b>${v('xin')}</b></div>
      <div class="inv-row"><span>疑</span><b>${v('yi')}</b></div>
      <div class="inv-row"><span>执念</span><b>${v('zhinan')}</b></div>
    </div>
    <div class="sheet-sec"><div class="sheet-h">记得的事</div>
      <p>${echoIron ? '墙根下那三根铁柱。' : '还没有什么非记住不可的事。'}</p>
      ${echoOld ? '<p>老卒数到七，没停。</p>' : ''}
    </div>
  `
}
