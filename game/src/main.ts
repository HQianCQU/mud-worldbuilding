import './style.css'
import { Compiler } from 'inkjs/full'
import inkSource from '../content/prologue.ink?raw'
import { GLOSSARY } from './glossary'
import { Combat, WEAPONS } from './combat'

const SAVE_KEY = 'duantianlu.save.v1'

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T

const ui = {
  story: byId<HTMLElement>('story'),
  choices: byId<HTMLElement>('choices'),
  place: byId<HTMLElement>('place'),
  day: byId<HTMLElement>('day'),
  barHp: byId<HTMLElement>('barHp'),
  barQi: byId<HTMLElement>('barQi'),
  barSt: byId<HTMLElement>('barSt'),
  toast: byId<HTMLElement>('toast'),
  btnSave: byId<HTMLButtonElement>('btnSave'),
  btnLoad: byId<HTMLButtonElement>('btnLoad'),
  combat: byId<HTMLElement>('combat'),
  cName: byId<HTMLElement>('cName'),
  cBar: byId<HTMLElement>('cBar'),
  cDist: byId<HTMLElement>('cDist')
}

let story: any = null
let day = 1
let ended = false
let combatOn = false

let combat: Combat | null = null
let awaitingCombat = false
let pendingEnemy = 'wolf'
let combatLogCursor = 0

type Stats = { hp: number; qi: number; st: number }
let lastStats: Stats = { hp: 42, qi: 3, st: 6 }

const termModal = byId<HTMLElement>('termModal')
const termTag = byId<HTMLElement>('termTag')
const termName = byId<HTMLElement>('termName')
const termDesc = byId<HTMLElement>('termDesc')

function openTerm(name: string): void {
  const t = GLOSSARY[name]
  if (!t) return
  termTag.textContent = t.tag ?? ''
  termName.textContent = t.title
  termDesc.textContent = t.body
  termModal.classList.add('on')
  termModal.setAttribute('aria-hidden', 'false')
}

function closeTerm(): void {
  termModal.classList.remove('on')
  termModal.setAttribute('aria-hidden', 'true')
}

function compile(): void {
  const compiler = new Compiler(inkSource)
  story = compiler.Compile()
  day = 1
  ended = false
  combatOn = false
  combat = null
  awaitingCombat = false
  combatLogCursor = 0
  ui.combat.classList.remove('on')
  ui.story.innerHTML = ''
  ui.choices.innerHTML = ''
  ui.choices.classList.remove('end')
  ui.choices.classList.remove('moves')
  lastStats = currentStats()
}

function toast(msg: string): void {
  ui.toast.textContent = msg
  ui.toast.classList.add('show')
  window.setTimeout(() => ui.toast.classList.remove('show'), 1600)
}

const TERMS = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length)

function renderInline(text: string): DocumentFragment {
  const frag = document.createDocumentFragment()
  let i = 0
  while (i < text.length) {
    let next = -1
    let matched = ''
    for (const term of TERMS) {
      const idx = text.indexOf(term, i)
      if (idx >= 0 && (next < 0 || idx < next)) {
        next = idx
        matched = term
      }
    }
    if (next < 0) {
      frag.appendChild(document.createTextNode(text.slice(i)))
      break
    }
    if (next > i) frag.appendChild(document.createTextNode(text.slice(i, next)))
    const span = document.createElement('span')
    span.className = 'term'
    span.dataset.term = matched
    span.setAttribute('role', 'button')
    span.tabIndex = 0
    span.textContent = matched
    frag.appendChild(span)
    i = next + matched.length
  }
  return frag
}

function pushParagraph(text: string): void {
  const p = document.createElement('p')
  const speech = /^["「『]/.test(text) || /["」』]$/.test(text)
  p.className = speech ? 'para speech' : 'para'
  p.appendChild(renderInline(text))
  ui.story.appendChild(p)
}

function pushChosen(text: string): HTMLElement {
  const p = document.createElement('p')
  p.className = 'chosen'
  p.textContent = `你选择了：${text}`
  ui.story.appendChild(p)
  return p
}

function scrollToElement(target: HTMLElement, behavior: ScrollBehavior = 'smooth'): void {
  const top = target.getBoundingClientRect().top + window.scrollY - 74
  window.scrollTo({ top: Math.max(0, top), behavior })
}

function handleTags(tags: string[]): void {
  for (const raw of tags) {
    const s = raw.trim()
    const i = s.indexOf(':')
    const key = i < 0 ? s : s.slice(0, i)
    const val = i < 0 ? '' : s.slice(i + 1).trim()
    if (key === 'scene') ui.place.textContent = val
    else if (key === 'day') day = Number(val) || day
    else if (key === 'chapter_end') ended = true
    else if (key === 'combat') {
      combatOn = true
      pendingEnemy = val || 'wolf'
      ui.cName.textContent = val || '敌'
      ui.combat.classList.add('on')
    } else if (key === 'combat_end') {
      combatOn = false
      ui.combat.classList.remove('on')
    } else if (key === 'await_combat') {
      awaitingCombat = true
    }
  }
}

function currentStats(): Stats {
  return { hp: num('hp'), qi: num('qi'), st: num('st') }
}

function pulse(el: HTMLElement): void {
  el.classList.remove('pulse')
  void el.offsetWidth
  el.classList.add('pulse')
  window.setTimeout(() => el.classList.remove('pulse'), 620)
}

function pushDelta(text: string, bad: boolean): void {
  const p = document.createElement('p')
  p.className = 'delta ' + (bad ? 'bad' : 'good')
  p.textContent = `〔${text}〕`
  ui.story.appendChild(p)
}

function announceDelta(): void {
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

function syncCombatToInk(c: Combat): void {
  story.variablesState['hp'] = c.player.hp
  story.variablesState['st'] = c.player.st
  story.variablesState['qi'] = c.player.qi
}

function pushCombatLog(text: string): HTMLElement {
  const p = document.createElement('p')
  p.className = 'para combatlog'
  p.appendChild(renderInline(text))
  ui.story.appendChild(p)
  return p
}

function updateCombatHud(): void {
  if (!combat) return
  ui.cName.textContent = combat.enemy.name
  ui.cBar.style.width = pct(combat.enemy.hp, combat.enemy.maxHp)
  ui.cDist.textContent = combat.rangeName()
  ui.combat.classList.add('on')
}

function renderCombatMoves(): void {
  if (!combat) return
  ui.choices.innerHTML = ''
  ui.choices.classList.remove('end')
  ui.choices.classList.add('moves')
  for (const m of combat.moves()) {
    const b = document.createElement('button')
    b.className = 'choice move'
    const label = document.createElement('span')
    label.textContent = m.name
    const hint = document.createElement('small')
    hint.textContent = m.hint + (combat.canUse(m) ? '' : ' · 距离不符')
    b.append(label, hint)
    if (!combat.canUse(m)) b.disabled = true
    b.addEventListener('click', () => doCombatMove(m.id))
    ui.choices.appendChild(b)
  }
}

function startCombat(): void {
  const hp = num('hp')
  const maxhp = num('maxhp') || 42
  const pin = num('pin') || 2
  const weapon = String(story.variablesState['weapon'] ?? 'dao') as keyof typeof WEAPONS
  const armor = String(story.variablesState['armor'] ?? '布衣')
  const st = num('st')
  const qi = num('qi')
  combat = new Combat({ hp, maxHp: maxhp, pin, weapon, armorName: armor, st, qi, enemy: pendingEnemy })
  const w = WEAPONS[weapon] ?? WEAPONS.dao
  pushParagraph(`〔兵器：${w.name} · 护具：${armor} · 品级：${pin} 品〕`)
  let firstLog: HTMLElement | null = null
  for (const line of combat.log) {
    const node = pushCombatLog(line)
    if (!firstLog) firstLog = node
  }
  combatLogCursor = combat.log.length
  updateCombatHud()
  renderCombatMoves()
  if (firstLog) scrollToElement(firstLog, 'auto')
}

function doCombatMove(id: string): void {
  const c = combat
  if (!c || c.result) return
  c.act(id)
  let firstNew: HTMLElement | null = null
  for (let i = combatLogCursor; i < c.log.length; i++) {
    const node = pushCombatLog(c.log[i])
    if (!firstNew) firstNew = node
  }
  combatLogCursor = c.log.length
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

function finishCombat(): void {
  const c = combat
  if (!c) return
  syncCombatToInk(c)
  story.variablesState['combat_result'] = c.result === 'win' ? 'win' : 'escape'
  combat = null
  combatOn = false
  ui.combat.classList.remove('on')
  story.ChoosePathString('wolf_after')
  next()
}

function num(key: string): number {
  const v = story?.variablesState?.[key]
  return typeof v === 'number' ? v : 0
}

function pct(v: number, max: number): string {
  if (!max) return '0%'
  return Math.max(0, Math.min(100, (v / max) * 100)) + '%'
}

function renderStatus(): void {
  const hp = num('hp'), maxhp = num('maxhp') || 42
  const qi = num('qi'), maxqi = num('maxqi') || 10
  const st = num('st'), maxst = num('maxst') || 10
  ui.barHp.style.width = pct(hp, maxhp)
  ui.barQi.style.width = pct(qi, maxqi)
  ui.barSt.style.width = pct(st, maxst)
  ui.day.textContent = day <= 1 ? '第 1 日' : `第 ${day} 日`
}

function renderChoices(): void {
  ui.choices.innerHTML = ''
  ui.choices.classList.remove('moves')
  if (ended) {
    renderEnd()
    return
  }
  const choices: any[] = story.currentChoices ?? []
  for (let i = 0; i < choices.length; i++) {
    const c = choices[i]
    const b = document.createElement('button')
    b.className = 'choice'
    const label = document.createElement('span')
    label.textContent = c.text
    b.appendChild(label)
    const tags: string[] = c.tags ?? []
    const ways = tags.filter((t: string) => t.startsWith('way:')).map((t: string) => t.slice(4))
    if (ways.length) {
      const small = document.createElement('small')
      small.textContent = ways.join(' · ')
      b.appendChild(small)
    }
    b.addEventListener('click', () => {
      if (b.disabled) return
      for (const btn of ui.choices.querySelectorAll('button')) btn.disabled = true
      const echo = pushChosen(c.text)
      scrollToElement(echo, 'auto')
      story.ChooseChoiceIndex(i)
      next()
      scrollToElement(echo, 'smooth')
    })
    ui.choices.appendChild(b)
  }
}

function renderEnd(): void {
  const route = String(story?.variablesState?.['route'] ?? '')
  const card = document.createElement('div')
  card.className = 'endcard'
  const eyebrow = document.createElement('div')
  eyebrow.className = 'ec-eyebrow'
  eyebrow.textContent = '序章 · 完'
  const line = document.createElement('p')
  line.className = 'ec-line'
  line.textContent = `纪年：正光四年冬，怀朔。你选择了「${route}」。`
  const hint = document.createElement('p')
  hint.className = 'ec-hint'
  hint.textContent = 'M1 垂直切片到此为止。第一章等待接入。'
  const btn = document.createElement('button')
  btn.className = 'btn primary'
  btn.textContent = '重新开始'
  btn.addEventListener('click', () => {
    compile()
    next()
  })
  card.append(eyebrow, line, hint, btn)
  ui.choices.appendChild(card)
  ui.choices.classList.add('end')
}

function next(): void {
  while (story.canContinue) {
    const text: string = story.Continue()
    const tags: string[] = story.currentTags ?? []
    handleTags(tags)
    const t = text.trim()
    if (t) pushParagraph(t)
    if (awaitingCombat || ended) break
  }
  if (awaitingCombat) {
    awaitingCombat = false
    startCombat()
    return
  }
  renderChoices()
  renderStatus()
  announceDelta()
}

function save(): void {
  if (!story) return
  localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, ink: story.state.ToJson(), day, ended, at: Date.now() }))
  toast('已存档')
}

function load(): void {
  const raw = localStorage.getItem(SAVE_KEY)
  if (!raw) {
    toast('没有存档')
    return
  }
  try {
    const data = JSON.parse(raw)
    compile()
    story.state.LoadJson(data.ink)
    day = data.day ?? 1
    ended = !!data.ended
    lastStats = currentStats()
    ui.story.innerHTML = ''
    pushParagraph('（读取存档）')
    next()
    toast('已读档')
  } catch (e) {
    toast('读档失败')
    console.error(e)
  }
}

function boot(): void {
  ui.btnSave.addEventListener('click', save)
  ui.btnLoad.addEventListener('click', load)

  ui.story.addEventListener('click', (e) => {
    const hit = (e.target as HTMLElement).closest('.term') as HTMLElement | null
    if (hit?.dataset.term) openTerm(hit.dataset.term)
  })
  ui.story.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    const hit = (e.target as HTMLElement).closest('.term') as HTMLElement | null
    if (hit?.dataset.term) {
      e.preventDefault()
      openTerm(hit.dataset.term)
    }
  })
  byId<HTMLElement>('termBg').addEventListener('click', closeTerm)
  byId<HTMLElement>('termClose').addEventListener('click', closeTerm)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeTerm()
  })

  try {
    compile()
    next()
  } catch (e) {
    console.error(e)
    pushParagraph('启动失败：' + String((e as Error).message ?? e))
    pushParagraph('请确认已执行 npm install，且 inkjs 版本可用。')
  }
}

boot()
