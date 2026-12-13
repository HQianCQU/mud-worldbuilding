import { WEAPONS } from '../combat'
import { CODEX_NOTES, CODEX_PERSONS, CODEX_TEXT, CODEX_TITLE, CODEX_TRANS } from '../data/codex'
import { ITEMS } from '../data/items'
import { MAP_NODES, MAP_ROUTES, nodeById, routeBetween } from '../data/map'
import { SKILLS } from '../data/skills'
import { consume, equip } from '../inventory'
import { loadMeta } from '../meta'
import { game, inkVar, num, setInkVar } from '../state'
import { closeModal, openModal, toast, ui } from './dom'
import { pushParagraph } from './log'
import { qual } from './sheet'
import { announceDelta, dayLabel, renderStatus } from './status'
import { openScrapCard } from './term'

// 「册」：舆图、抄本、人物、年表四页

export type BookTab = 'map' | 'codex' | 'people' | 'chron'

let tab: BookTab = 'map'
let codexShowTrans = true

export function openBook(t: BookTab): void {
  if (!game.story) return
  tab = t
  openModal(ui.bookModal)
  renderBook()
}

export function closeBook(): void {
  closeModal(ui.bookModal)
}

export function switchBookTab(t: BookTab): void {
  tab = t
  renderBook()
}

function renderBook(): void {
  ui.bookModal.querySelectorAll('[data-book]').forEach(b => {
    b.classList.toggle('on', (b as HTMLElement).dataset.book === tab)
  })
  if (tab === 'map') renderMap()
  else if (tab === 'codex') renderCodex()
  else if (tab === 'people') renderPeople()
  else renderChron()
}

// ── 舆图

/** 当前城池存在剧本的 place 变量里，随新局重置、随存档保存。 */
function currentPlace(): string {
  return String(inkVar('place') || '怀朔')
}

function currentPlaceId(): string {
  return MAP_NODES.find(n => n.name === currentPlace())?.id ?? 'huaishuo'
}

function renderMap(): void {
  const cur = currentPlaceId()
  const lines = MAP_ROUTES.map(r => {
    const a = nodeById(r.a)!
    const b = nodeById(r.b)!
    return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-edge"/>`
  }).join('')
  const nodes = MAP_NODES.map(n => {
    const cls = n.id === cur ? 'map-node current' : 'map-node'
    return `<g class="${cls}" data-node="${n.id}"><circle cx="${n.x}" cy="${n.y}" r="2.6"/><text x="${n.x}" y="${n.y - 4}">${n.name}</text></g>`
  }).join('')
  ui.bookBody.innerHTML = `
    <div class="map-box"><svg viewBox="0 0 100 60">${lines}${nodes}</svg></div>
    <p class="map-hint">当前：${currentPlace()} · ${dayLabel()}</p>
    <div class="map-info" id="mapInfo"><p>点一座城，看能不能去。</p></div>
  `
  ui.bookBody.querySelectorAll<SVGGElement>('[data-node]').forEach(g => {
    g.addEventListener('click', () => showMapNode(g.dataset.node ?? ''))
  })
}

function showMapNode(id: string): void {
  const n = nodeById(id)
  if (!n) return
  const from = currentPlaceId()
  const route = routeBetween(from, id)
  const canGo = id !== from && !!route
  const info = document.getElementById('mapInfo')
  if (!info) return
  info.innerHTML = `
    <h4>${n.name}</h4>
    <p>${n.desc}</p>
    ${id === from ? '<p class="map-now">你在这里。</p>' : ''}
    ${route ? `<p class="map-now">从${currentPlace()}去，约 ${route.days} 日。</p>` : '<p class="map-now">没有直路。</p>'}
    ${canGo ? `<button class="btn primary" id="mapGo">前往</button>` : ''}
  `
  const go = document.getElementById('mapGo') as HTMLButtonElement | null
  if (go && route) {
    go.addEventListener('click', () => {
      const before = currentPlace()
      setInkVar('day', num('day') + route.days)
      setInkVar('place', n.name)
      ui.place.textContent = n.name
      pushParagraph(`你从${before}上路。走了 ${route.days} 日，到了${n.name}。`)
      toast(`到了${n.name}`)
      renderMap()
      renderStatus()
    })
  }
}

// ── 抄本

function renderCodex(): void {
  const hasRubbing = game.inventory.some(i => i.id === 'rubbing')
  if (!hasRubbing) {
    ui.bookBody.innerHTML = `<div class="book-empty">你还没有可读的抄本。<br><span>在墙根拓下那行字之后，这里会有东西。</span></div>`
    return
  }
  const textHtml = CODEX_TEXT.map(line => `<p>${line}</p>`).join('')
  const transHtml = CODEX_TRANS.map((line, i) => `<p><span class="n">${i + 1}</span>${line}</p>`).join('')
  const notesHtml = CODEX_NOTES.map(n => {
    return `<div class="codex-note ${n.hand}"><button class="who" data-card="${n.person}">${n.who}</button><p>${n.text}</p></div>`
  }).join('')
  ui.bookBody.innerHTML = `
    <div class="codex-head">
      <div class="codex-title">${CODEX_TITLE}</div>
      <button class="mini" id="codexTransBtn">${codexShowTrans ? '收起今译' : '今译'}</button>
    </div>
    <div class="codex-wrap">
      <div class="codex-doc"><div class="codex-vtext">${textHtml}</div></div>
      <div class="codex-side">
        ${codexShowTrans ? `<div class="codex-trans"><h5>今译 · 白话</h5>${transHtml}</div>` : ''}
        <div class="codex-notes">${notesHtml}</div>
      </div>
    </div>
  `
  document.getElementById('codexTransBtn')?.addEventListener('click', () => {
    codexShowTrans = !codexShowTrans
    renderCodex()
  })
  ui.bookBody.querySelectorAll<HTMLElement>('[data-card]').forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.card ?? ''
      const p = CODEX_PERSONS[name]
      if (p) openScrapCard(name, p.meta, p.body, p.tag)
    })
  })
}

// ── 人物（原来的人物志弹层并入这里）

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

function renderPeople(): void {
  const { equipped, money, skills } = game
  const skillNames = skills.map(id => SKILLS[id]?.name).filter(Boolean).join(' · ')
  const yinji = String(inkVar('yinji') ?? '未定')
  const weaponName = WEAPONS[equipped.weapon]?.name ?? '刀'
  const v = (k: string) => qual(Number(inkVar(k)) || 0)
  const echoIron = Boolean(inkVar('echo_iron'))
  const echoOld = Boolean(inkVar('echo_old'))
  ui.bookBody.innerHTML = `
    <div class="sheet-sec"><div class="sheet-h">出身</div><p>${yinji} · ${weaponName} · ${equipped.armor} · ${num('pin') || 2} 品</p></div>
    <div class="sheet-sec"><div class="sheet-h">装备</div>${equipRowsHTML() || '<p>没有可换的。</p>'}</div>
    <div class="sheet-sec"><div class="sheet-h">会的东西</div><p>${skillNames || '还没有学什么。'}</p></div>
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
  ui.bookBody.querySelectorAll<HTMLElement>('[data-use]').forEach(btn => {
    btn.addEventListener('click', () => useItem(btn.dataset.use ?? ''))
  })
  ui.bookBody.querySelectorAll<HTMLElement>('[data-equip]').forEach(btn => {
    btn.addEventListener('click', () => equipItem(btn.dataset.equip ?? ''))
  })
}

function equipItem(id: string): void {
  const def = equip(id)
  if (!def) return
  toast(`换上了${def.name}`)
  renderPeople()
}

function useItem(id: string): void {
  const def = consume(id)
  if (!def) return
  renderStatus()
  announceDelta()
  toast(`用了${def.name}`)
  renderPeople()
}

// ── 年表

function renderChron(): void {
  const meta = loadMeta()
  const entries = meta.chronicle.length
    ? meta.chronicle.map(e => `<div class="chron-row">${e}</div>`).join('')
    : '<p class="book-empty">还什么都没有发生。</p>'
  const echoIron = Boolean(inkVar('echo_iron'))
  const echoOld = Boolean(inkVar('echo_old'))
  const open = [
    echoIron ? '墙根下那三根铁柱的来历。' : '',
    echoOld ? '老卒数到七之后，墙里还有什么。' : ''
  ].filter(Boolean)
  ui.bookBody.innerHTML = `
    <div class="sheet-sec"><div class="sheet-h">纪年</div>${entries}</div>
    <div class="sheet-sec"><div class="sheet-h">未解之事</div>
      ${open.length ? open.map(t => `<div class="chron-row dim">${t}<span>此物未竟</span></div>`).join('') : '<p class="book-empty">没有。</p>'}
    </div>
  `
}
