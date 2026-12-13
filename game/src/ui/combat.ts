import { Combat, WEAPONS } from '../combat'
import { ITEMS } from '../data/items'
import { removeItem } from '../inventory'
import { unlockAchievement } from '../meta'
import { game, num, setInkVar } from '../state.svelte'
import { jumpTo } from '../story'
import { pct, scrollToElement, toast, ui } from './dom'
import { pushCombatLog, pushParagraph } from './log'
import { announceDelta, renderStatus } from './status'

// 战斗界面：敌人血条、招式/技/物三页按钮、战斗日志。数值计算在 ../combat.ts。

type CombatMenu = 'moves' | 'skills' | 'items'

let combat: Combat | null = null
/** 战斗日志已经写到行记里的条数。 */
let logCursor = 0
let menu: CombatMenu = 'moves'
/** 战斗结束后回到剧本的哪个节点。 */
let resume = ''

/** 新开一局或读档时清掉打到一半的战斗。 */
export function resetCombat(): void {
  combat = null
  logCursor = 0
  resume = ''
  ui.combat.classList.remove('on')
}

/** 显示（给名字）或收起（null）敌人血条。 */
export function combatHud(enemyName: string | null): void {
  if (enemyName === null) {
    ui.combat.classList.remove('on')
    return
  }
  ui.cName.textContent = enemyName
  ui.combat.classList.add('on')
}

function updateCombatHud(): void {
  if (!combat) return
  ui.cName.textContent = combat.enemy.name
  ui.cBar.style.width = pct(combat.enemy.hp, combat.enemy.maxHp)
  ui.cDist.textContent = `${combat.rangeName()} · 第 ${combat.round} 合`
  ui.combat.classList.add('on')
}

function syncCombatToInk(c: Combat): void {
  setInkVar('hp', c.player.hp)
  setInkVar('st', c.player.st)
  setInkVar('qi', c.player.qi)
}

function usableItems() {
  return game.inventory.filter(i => ITEMS[i.id]?.effect)
}

function tabButton(label: string, key: CombatMenu, count = 0): HTMLButtonElement {
  const b = document.createElement('button')
  b.className = 'combat-tab' + (menu === key ? ' on' : '')
  b.textContent = count > 0 ? `${label} ${count}` : label
  b.addEventListener('click', () => {
    menu = key
    renderCombatMoves()
  })
  return b
}

function moveButton(label: string, hint: string, disabled: boolean, onClick: () => void, extra = ''): HTMLButtonElement {
  const b = document.createElement('button')
  b.className = 'choice move' + (extra ? ' ' + extra : '')
  const l = document.createElement('span')
  l.textContent = label
  const h = document.createElement('small')
  h.textContent = hint
  b.append(l, h)
  b.disabled = disabled
  b.addEventListener('click', onClick)
  return b
}

function renderCombatMoves(): void {
  if (!combat) return
  ui.choices.innerHTML = ''
  ui.choices.classList.remove('end')
  ui.choices.classList.add('combat-actions')

  const tabs = document.createElement('div')
  tabs.className = 'combat-tabs'
  tabs.append(
    tabButton('招式', 'moves'),
    tabButton('技', 'skills', combat.skills().length),
    tabButton('物', 'items', usableItems().length)
  )
  ui.choices.appendChild(tabs)

  const grid = document.createElement('div')
  grid.className = 'combat-grid'
  ui.choices.appendChild(grid)

  if (menu === 'moves') {
    for (const m of combat.moves()) {
      const disabled = !combat.canUse(m)
      grid.appendChild(moveButton(
        m.name,
        m.hint + (disabled ? ' · 距离不符' : ''),
        disabled,
        () => doMove(m.id)
      ))
    }
    return
  }

  if (menu === 'skills') {
    const list = combat.skills()
    if (!list.length) {
      grid.appendChild(moveButton('还没有技能', '打赢或学会之后会出现在这里', true, () => {}))
      return
    }
    for (const sk of list) {
      const okRange = combat.distance >= sk.minRange && combat.distance <= sk.maxRange
      const okQi = combat.player.qi >= sk.costQi
      const hint = `${sk.desc} · 内息 ${sk.costQi}${okRange ? '' : ' · 距离不符'}${okQi ? '' : ' · 内息不足'}`
      grid.appendChild(moveButton(
        `技 · ${sk.name}`, hint, !okRange || !okQi,
        () => doMove('skill:' + sk.id), 'skill'
      ))
    }
    return
  }

  const items = usableItems()
  if (!items.length) {
    grid.appendChild(moveButton('没有可用的物品', '行囊里没有能用的东西', true, () => {}))
    return
  }
  for (const inv of items) {
    const def = ITEMS[inv.id]
    grid.appendChild(moveButton(
      `物 · ${def.name} ×${inv.count}`, def.desc, false,
      () => doItem(inv.id), 'item'
    ))
  }
}

export function startCombat(enemy: string, resumeAt: string): void {
  const hp = num('hp')
  const maxhp = num('maxhp') || 42
  const pin = num('pin') || 2
  const { weapon, armor } = game.equipped
  const st = num('st')
  const qi = num('qi')
  menu = 'moves'
  resume = resumeAt
  combat = new Combat({ hp, maxHp: maxhp, pin, weapon, armorName: armor, st, qi, enemy, skills: game.skills })
  const w = WEAPONS[weapon] ?? WEAPONS.dao
  pushParagraph(`〔兵器：${w.name} · 护具：${armor} · 品级：${pin} 品〕`)
  let firstLog: HTMLElement | null = null
  for (const line of combat.log) {
    const node = pushCombatLog(line)
    if (!firstLog) firstLog = node
  }
  logCursor = combat.log.length
  updateCombatHud()
  renderCombatMoves()
  if (firstLog) scrollToElement(firstLog, 'auto')
}

function doMove(id: string): void {
  const c = combat
  if (!c || c.result) return
  c.act(id)
  afterAction(c)
}

function doItem(id: string): void {
  const c = combat
  const def = ITEMS[id]
  const inv = game.inventory.find(i => i.id === id)
  if (!c || !def || !def.effect || !inv) return
  c.useItem(def.effect, def.name)
  removeItem(id)
  afterAction(c)
}

/** 出手或用物之后：把新日志写进行记，同步数值，分出胜负就结束。 */
function afterAction(c: Combat): void {
  let firstNew: HTMLElement | null = null
  for (let i = logCursor; i < c.log.length; i++) {
    const node = pushCombatLog(c.log[i])
    if (!firstNew) firstNew = node
  }
  logCursor = c.log.length
  syncCombatToInk(c)
  renderStatus()
  announceDelta()
  updateCombatHud()
  if (c.result) {
    finishCombat()
    if (firstNew) scrollToElement(firstNew, 'smooth')
    return
  }
  renderCombatMoves()
  if (firstNew) scrollToElement(firstNew, 'smooth')
}

function achieve(id: string): void {
  const def = unlockAchievement(id)
  if (def) toast(`成就：${def.name}`)
}

function finishCombat(): void {
  const c = combat
  if (!c) return
  syncCombatToInk(c)
  setInkVar('combat_result', c.result === 'win' ? 'win' : 'escape')
  if (c.result === 'win') {
    achieve('ach_wolf_win')
    if (!game.skills.includes('langbu')) {
      game.skills.push('langbu')
      pushParagraph('你从这场搏斗里学会了一式：狼步。')
      achieve('ach_learn_skill')
    }
  }
  combat = null
  ui.combat.classList.remove('on')
  const path = resume || 'wolf_after'
  resume = ''
  jumpTo(path)
}
