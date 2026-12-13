import './style.css'
import { Compiler } from 'inkjs/full'
import inkSource from '../content/story.ink?raw'
import { GLOSSARY } from './glossary'
import { Combat, WEAPONS } from './combat'
import { BASE_ATTRS, ORIGINS, pickQuestions, pickChapterQuestion, feedbackLine, type AttrKey, type Deltas, type Origin, type Question } from './questions'
import { ORIGIN_SKILL, SKILLS } from './skills'
import { ENDINGS, ACHIEVEMENTS } from './achievements'
import { ITEMS, START_KITS, TRADE_GOODS } from './items'
import { CODEX_TITLE, CODEX_TEXT, CODEX_TRANS, CODEX_NOTES, CODEX_PERSONS } from './codex'

const SAVE_KEY = 'duantianlu.save.v1'
const META_KEY = 'duantianlu.meta.v1'

type Meta = { unlockedQuestions: string[]; endings: string[]; achievements: string[]; chronicle: string[] }

function loadMeta(): Meta {
  try {
    const raw = JSON.parse(localStorage.getItem(META_KEY) ?? '{}')
    return {
      unlockedQuestions: Array.isArray(raw.unlockedQuestions) ? raw.unlockedQuestions : [],
      endings: Array.isArray(raw.endings) ? raw.endings : [],
      achievements: Array.isArray(raw.achievements) ? raw.achievements : [],
      chronicle: Array.isArray(raw.chronicle) ? raw.chronicle : []
    }
  } catch {
    return { unlockedQuestions: [], endings: [], achievements: [], chronicle: [] }
  }
}

function saveMeta(meta: Meta): void {
  localStorage.setItem(META_KEY, JSON.stringify(meta))
}

function markAchievement(id: string): void {
  const meta = loadMeta()
  if (meta.achievements.includes(id)) return
  meta.achievements.push(id)
  saveMeta(meta)
  const def = ACHIEVEMENTS.find(a => a.id === id)
  if (def) toast(`成就：${def.name}`)
}

const ENDING_BY_ROUTE: Record<string, string> = {
  '守烽': 'end_shoufeng',
  '流民': 'end_liumin',
  '南下': 'end_nanxia'
}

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
  btnStart: byId<HTMLButtonElement>('btnStart'),
  btnContinue: byId<HTMLButtonElement>('btnContinue'),
  btnBook: byId<HTMLButtonElement>('btnBook'),
  btnCollection: byId<HTMLButtonElement>('btnCollection'),
  sheetTitle: byId<HTMLElement>('sheetTitle'),
  bookModal: byId<HTMLElement>('bookModal'),
  bookBody: byId<HTMLElement>('bookBody'),
  cover: byId<HTMLElement>('cover'),
  coverMeta: byId<HTMLElement>('coverMeta'),
  setup: byId<HTMLElement>('setup'),
  setupProgress: byId<HTMLElement>('setupProgress'),
  setupText: byId<HTMLElement>('setupText'),
  setupFeedback: byId<HTMLElement>('setupFeedback'),
  setupChoices: byId<HTMLElement>('setupChoices'),
  sheetModal: byId<HTMLElement>('sheetModal'),
  tradeModal: byId<HTMLElement>('tradeModal'),
  tradeMoney: byId<HTMLElement>('tradeMoney'),
  tradeList: byId<HTMLElement>('tradeList'),
  sheetBody: byId<HTMLElement>('sheetBody'),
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
let combatMenu: 'moves' | 'skills' | 'items' = 'moves'
let bookTab: 'map' | 'codex' | 'people' | 'chron' = 'map'
let currentPlace = '怀朔'
let codexShowTrans = true
let skills: string[] = []
let wolfWon = false

type InvItem = { id: string; count: number }
let inventory: InvItem[] = []
let money = { qian: 0, bo: 0, renqing: 0 }
let awaitingTrade = false
let awaitingChapterQ = ''
let combatResume = ''
let equipped: { weapon: keyof typeof WEAPONS; armor: string } = { weapon: 'dao', armor: '布衣' }
let pendingResume = ''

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

function qual(v: number): string {
  if (v >= 7) return '很重'
  if (v >= 5) return '明显'
  if (v >= 3) return '有一些'
  return '几乎不计'
}

function sheetRow(name: string, v: number): string {
  return `<div class="sheet-row"><span>${name}</span><b>${qual(v)}</b></div>`
}

function openSheet(): void {
  if (!story) return
  const v = (k: string) => num(k)
  const yinji = String(story.variablesState['yinji'] ?? '未定')
  const weapon = equipped.weapon
  const armor = equipped.armor
  const pin = num('pin') || 2
  const w = WEAPONS[weapon] ?? WEAPONS.dao
  const echoIron = Boolean(story.variablesState['echo_iron'])
  const echoOld = Boolean(story.variablesState['echo_old'])
  const itemRows = inventory.length
    ? inventory.map(inv => {
        const def = ITEMS[inv.id]
        if (!def) return ''
        const useBtn = def.effect ? `<button class="mini" data-use="${inv.id}">用</button>` : ''
        return `<div class="inv-row"><span>${def.name} ×${inv.count}</span>${useBtn}</div>`
      }).join('')
    : '<p>空着。</p>'
  const equipRows = inventory.filter(inv => ITEMS[inv.id]?.slot).map(inv => {
    const def = ITEMS[inv.id]
    const active = def.slot === 'weapon' ? equipped.weapon === def.weapon : equipped.armor === def.armorName
    const btn = active ? '' : `<button class="mini" data-equip="${inv.id}">换</button>`
    return `<div class="inv-row"><span>${def.name}${active ? '（已装备）' : ''}</span>${btn}</div>`
  }).join('')
  ui.sheetTitle.textContent = '人物志'
  ui.sheetBody.innerHTML = `
    <div class="sheet-sec">
      <div class="sheet-h">出身</div>
      <p>${yinji} · ${w.name} · ${armor} · ${pin} 品</p>
    </div>
    <div class="sheet-sec">
      <div class="sheet-h">装备</div>
      <p>兵刃：${WEAPONS[equipped.weapon].name} · 护具：${equipped.armor}</p>
      ${equipRows}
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
      ${sheetRow('恻隐', v('huiyin'))}
      ${sheetRow('猜忌', v('caiji'))}
      ${sheetRow('胆气', v('danqi'))}
      ${sheetRow('世故', v('shigu'))}
      ${sheetRow('信', v('xin'))}
      ${sheetRow('疑', v('yi'))}
      ${sheetRow('执念', v('zhinan'))}
    </div>
    <div class="sheet-sec">
      <div class="sheet-h">记得的事</div>
      <p>${echoIron ? '墙根下那三根铁柱。' : '还没有什么非记住不可的事。'}</p>
      ${echoOld ? '<p>老卒数到七，没停。</p>' : ''}
    </div>
    <p class="sheet-note">这些只是说法，不是数字。</p>
  `
  ui.sheetBody.querySelectorAll<HTMLElement>('[data-use]').forEach(btn => {
    btn.addEventListener('click', () => useItem(btn.dataset.use ?? ''))
  })
  ui.sheetBody.querySelectorAll<HTMLElement>('[data-equip]').forEach(btn => {
    btn.addEventListener('click', () => equipItem(btn.dataset.equip ?? ''))
  })
  ui.sheetModal.classList.add('on')
  ui.sheetModal.setAttribute('aria-hidden', 'false')
}

function closeSheet(): void {
  ui.sheetModal.classList.remove('on')
  ui.sheetModal.setAttribute('aria-hidden', 'true')
}

function addItem(id: string, count = 1): void {
  const inv = inventory.find(i => i.id === id)
  if (inv) inv.count += count
  else inventory.push({ id, count })
}

function removeItem(id: string, count = 1): void {
  const inv = inventory.find(i => i.id === id)
  if (!inv) return
  inv.count -= count
  if (inv.count <= 0) inventory = inventory.filter(i => i.id !== id)
}

function equipItem(id: string): void {
  const def = ITEMS[id]
  if (!def || !def.slot) return
  if (def.slot === 'weapon' && def.weapon) {
    equipped.weapon = def.weapon
    story.variablesState['weapon'] = def.weapon
  }
  if (def.slot === 'armor' && def.armorName) {
    equipped.armor = def.armorName
    story.variablesState['armor'] = def.armorName
  }
  toast(`换上了${def.name}`)
  openSheet()
}

function useItem(id: string): void {
  const def = ITEMS[id]
  const inv = inventory.find(i => i.id === id)
  if (!def || !inv || !def.effect) return
  const ef = def.effect
  if (ef.hp) story.variablesState['hp'] = Math.min(num('maxhp'), num('hp') + ef.hp)
  if (ef.st) story.variablesState['st'] = Math.min(num('maxst'), num('st') + ef.st)
  if (ef.qi) story.variablesState['qi'] = Math.min(num('maxqi'), num('qi') + ef.qi)
  removeItem(id)
  renderStatus()
  announceDelta()
  toast(`用了${def.name}`)
  openSheet()
}

function renderTrade(): void {
  ui.tradeMoney.textContent = `钱 ${money.qian} · 帛 ${money.bo} · 人情 ${money.renqing}`
  ui.tradeList.innerHTML = ''
  for (const g of TRADE_GOODS) {
    const def = ITEMS[g.id]
    if (!def) continue
    const row = document.createElement('div')
    row.className = 'trade-row'
    const info = document.createElement('div')
    info.className = 'trade-name'
    const name = document.createElement('span')
    name.textContent = def.name
    const desc = document.createElement('small')
    desc.textContent = def.desc
    info.append(name, desc)
    const btn = document.createElement('button')
    btn.className = 'btn mini'
    btn.textContent = `${g.price} 钱`
    btn.addEventListener('click', () => {
      if (money.qian < g.price) {
        toast('钱不够')
        return
      }
      money.qian -= g.price
      addItem(g.id)
      renderTrade()
      toast(`买了${def.name}`)
    })
    row.append(info, btn)
    ui.tradeList.appendChild(row)
  }
}

function openTrade(): void {
  renderTrade()
  ui.tradeModal.classList.add('on')
  ui.tradeModal.setAttribute('aria-hidden', 'false')
}

function closeTrade(): void {
  ui.tradeModal.classList.remove('on')
  ui.tradeModal.setAttribute('aria-hidden', 'true')
  story.ChoosePathString('dawn_choices')
  next()
}

function openAchievements(): void {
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
  ui.sheetModal.classList.add('on')
  ui.sheetModal.setAttribute('aria-hidden', 'false')
}

function showCover(): void {
  ui.setup.classList.add('off')
  ui.cover.classList.remove('off')
  ui.btnContinue.style.display = localStorage.getItem(SAVE_KEY) ? '' : 'none'
  const meta = loadMeta()
  ui.coverMeta.textContent = meta.unlockedQuestions.length
    ? `已记住 ${meta.unlockedQuestions.length} 个问题`
    : ''
}

function hideCover(): void {
  ui.cover.classList.add('off')
}

type SetupStep = { kind: 'intro' } | { kind: 'origin' } | { kind: 'q'; q: Question }

let setupSteps: SetupStep[] = []
let setupIndex = 0
let setupAttrs: Record<AttrKey, number> = { ...BASE_ATTRS }
let setupOrigin: Origin | null = null

function setupButton(label: string, onClick: () => void, hint?: string): void {
  const b = document.createElement('button')
  b.className = 'choice'
  const span = document.createElement('span')
  span.textContent = label
  b.appendChild(span)
  if (hint) {
    const small = document.createElement('small')
    small.textContent = hint
    b.appendChild(small)
  }
  b.addEventListener('click', onClick)
  ui.setupChoices.appendChild(b)
}

function startSetup(): void {
  hideCover()
  setupSteps = [
    { kind: 'intro' },
    { kind: 'origin' },
    ...pickQuestions(3, 'global', loadMeta().unlockedQuestions).map(q => ({ kind: 'q' as const, q }))
  ]
  setupIndex = 0
  setupAttrs = { ...BASE_ATTRS }
  setupOrigin = null
  skills = []
  inventory = []
  money = { qian: 0, bo: 0, renqing: 0 }
  equipped = { weapon: 'dao', armor: '布衣' }
  ui.setup.classList.remove('off')
  renderSetupStep()
}

function renderSetupStep(): void {
  const step = setupSteps[setupIndex]
  ui.setupProgress.textContent = `序章准备 · ${setupIndex + 1} / ${setupSteps.length}`
  ui.setupFeedback.textContent = ''
  ui.setupFeedback.classList.remove('on')
  ui.setupChoices.innerHTML = ''
  ui.setupText.innerHTML = ''

  if (step.kind === 'intro') {
    ui.setupText.innerHTML = `
      <p>北魏正光四年（523），北方六镇连年饥荒。朝廷迁都洛阳已三十年，镇民仍是军户，世代当兵，不能改行。</p>
      <p>这一年冬天，沃野镇有人杀了镇将。雪下到第三天。</p>
      <p>你十六岁，在怀朔镇第三烽燧上守夜。</p>`
    setupButton('继续', () => advanceSetup())
    return
  }

  if (step.kind === 'origin') {
    ui.setupText.innerHTML = '<p class="setup-q">你是从哪里来的？</p>'
    for (const o of ORIGINS) setupButton(o.name, () => chooseOrigin(o), o.desc)
    return
  }

  ui.setupText.innerHTML = `<p class="setup-q">${step.q.text}</p>`
  for (const opt of step.q.options) {
    setupButton(opt.text, () => chooseOption(opt.deltas, opt.feedback))
  }
}

function applyDeltas(target: Record<AttrKey, number>, deltas: Deltas): void {
  for (const key of Object.keys(deltas) as AttrKey[]) {
    target[key] = Math.max(0, Math.min(10, target[key] + (deltas[key] ?? 0)))
  }
}

function showSetupFeedback(text: string): void {
  ui.setupFeedback.textContent = text
  ui.setupFeedback.classList.add('on')
  ui.setupChoices.innerHTML = ''
  setupButton('继续', () => advanceSetup())
}

function chooseOrigin(o: Origin): void {
  setupOrigin = o
  applyDeltas(setupAttrs, o.deltas)
  showSetupFeedback(`${feedbackLine(o.deltas)}　${o.desc}`)
}

function chooseOption(deltas: Deltas, feedback: string): void {
  applyDeltas(setupAttrs, deltas)
  showSetupFeedback(`${feedbackLine(deltas)}　${feedback}`)
}

function advanceSetup(): void {
  setupIndex++
  if (setupIndex >= setupSteps.length) {
    finishSetup()
    return
  }
  renderSetupStep()
}

function finishSetup(): void {
  ui.setup.classList.add('off')
  try {
    compile()
    for (const key of Object.keys(setupAttrs) as AttrKey[]) {
      story.variablesState[key] = setupAttrs[key]
    }
    if (setupOrigin) {
      story.variablesState['yinji'] = setupOrigin.name
      story.variablesState['weapon'] = setupOrigin.weapon
      story.variablesState['armor'] = setupOrigin.armor
      story.variablesState['pin'] = setupOrigin.pin
      const startSkill = ORIGIN_SKILL[setupOrigin.id]
      skills = startSkill ? [startSkill] : []
      if (setupAttrs.yi >= 6) skills.push('shiting')

      equipped = { weapon: setupOrigin.weapon as keyof typeof WEAPONS, armor: setupOrigin.armor }
      const kit = START_KITS[setupOrigin.id]
      if (kit) {
        inventory = kit.items.map(i => ({ ...i }))
        money = { qian: kit.qian, bo: kit.bo, renqing: kit.renqing }
      }
    }
    next()
  } catch (e) {
    console.error(e)
    pushParagraph('启动失败：' + String((e as Error).message ?? e))
  }
}

function askChapterQuestion(chapterId: string, resume: string): void {
  const q = pickChapterQuestion(chapterId, loadMeta().unlockedQuestions)
  if (!q || !resume) {
    if (resume) {
      story.ChoosePathString(resume)
      next()
    }
    return
  }
  ui.setup.classList.remove('off')
  ui.setupProgress.textContent = '第一章 · 一问'
  ui.setupFeedback.textContent = ''
  ui.setupFeedback.classList.remove('on')
  ui.setupChoices.innerHTML = ''
  ui.setupText.innerHTML = `<p class="setup-q">${q.text}</p>`
  for (const opt of q.options) {
    setupButton(opt.text, () => {
      const keys: AttrKey[] = ['huiyin', 'caiji', 'danqi', 'shigu', 'xin', 'yi', 'zhinan']
      for (const key of keys) {
        const delta = opt.deltas[key] ?? 0
        if (!delta) continue
        const cur = Number(story.variablesState[key]) || 0
        story.variablesState[key] = Math.max(0, Math.min(10, cur + delta))
      }
      ui.setupFeedback.textContent = `${feedbackLine(opt.deltas)}　${opt.feedback}`
      ui.setupFeedback.classList.add('on')
      ui.setupChoices.innerHTML = ''
      setupButton('继续', () => {
        ui.setup.classList.add('off')
        story.ChoosePathString(resume)
        next()
      })
    })
  }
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
  wolfWon = false
  awaitingTrade = false
  awaitingChapterQ = ''
  pendingResume = ''
  combatResume = ''
  ui.combat.classList.remove('on')
  ui.story.innerHTML = ''
  ui.choices.innerHTML = ''
  ui.choices.classList.remove('end')
  ui.choices.classList.remove('moves')
  ui.choices.classList.remove('combat-actions')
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
    else if (key === 'chapter_end') {
      ended = true
      recordChronicle()
    }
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
      combatResume = val || 'wolf_after'
    } else if (key === 'await_trade') {
      awaitingTrade = true
    } else if (key === 'await_chapter_question') {
      awaitingChapterQ = val
    } else if (key === 'resume') {
      pendingResume = val
    } else if (key === 'item') {
      const [id, cnt] = val.split(',')
      if (id) addItem(id, Number(cnt ?? 1) || 1)
    } else if (key === 'money') {
      money.qian += Number(val) || 0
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

function syncInventoryToInk(): void {
  if (!story) return
  story.variablesState['qian'] = money.qian
  story.variablesState['has_food'] = inventory.some(i => i.id === 'food') ? 1 : 0
  story.variablesState['has_fire'] = inventory.some(i => i.id === 'fire') ? 1 : 0
  story.variablesState['has_med'] = inventory.some(i => i.id === 'medicine') ? 1 : 0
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
  ui.cDist.textContent = `${combat.rangeName()} · 第 ${combat.round} 合`
  ui.combat.classList.add('on')
}

function combatTabButton(label: string, key: 'moves' | 'skills' | 'items', count = 0): HTMLButtonElement {
  const b = document.createElement('button')
  b.className = 'combat-tab' + (combatMenu === key ? ' on' : '')
  b.textContent = count > 0 ? `${label} ${count}` : label
  b.addEventListener('click', () => {
    combatMenu = key
    renderCombatMoves()
  })
  return b
}

function makeMoveButton(label: string, hint: string, disabled: boolean, onClick: () => void, extra = ''): HTMLButtonElement {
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
    combatTabButton('招式', 'moves'),
    combatTabButton('技', 'skills', combat.skills().length),
    combatTabButton('物', 'items', inventory.filter(i => ITEMS[i.id]?.effect).length)
  )
  ui.choices.appendChild(tabs)

  const grid = document.createElement('div')
  grid.className = 'combat-grid'
  ui.choices.appendChild(grid)

  if (combatMenu === 'moves') {
    for (const m of combat.moves()) {
      const disabled = !combat.canUse(m)
      grid.appendChild(makeMoveButton(
        m.name,
        m.hint + (disabled ? ' · 距离不符' : ''),
        disabled,
        () => doCombatMove(m.id)
      ))
    }
    return
  }

  if (combatMenu === 'skills') {
    const list = combat.skills()
    if (!list.length) {
      grid.appendChild(makeMoveButton('还没有技能', '打赢或学会之后会出现在这里', true, () => {}))
      return
    }
    for (const sk of list) {
      const okRange = combat.distance >= sk.minRange && combat.distance <= sk.maxRange
      const okQi = combat.player.qi >= sk.costQi
      const hint = `${sk.desc} · 内息 ${sk.costQi}${okRange ? '' : ' · 距离不符'}${okQi ? '' : ' · 内息不足'}`
      grid.appendChild(makeMoveButton(
        `技 · ${sk.name}`, hint, !okRange || !okQi,
        () => doCombatMove('skill:' + sk.id), 'skill'
      ))
    }
    return
  }

  const items = inventory.filter(i => ITEMS[i.id]?.effect)
  if (!items.length) {
    grid.appendChild(makeMoveButton('没有可用的物品', '行囊里没有能用的东西', true, () => {}))
    return
  }
  for (const inv of items) {
    const def = ITEMS[inv.id]
    grid.appendChild(makeMoveButton(
      `物 · ${def.name} ×${inv.count}`, def.desc, false,
      () => doCombatItem(inv.id), 'item'
    ))
  }
}

function startCombat(): void {
  const hp = num('hp')
  const maxhp = num('maxhp') || 42
  const pin = num('pin') || 2
  const weapon = equipped.weapon
  const armor = equipped.armor
  const st = num('st')
  const qi = num('qi')
  combatMenu = 'moves'
  combat = new Combat({ hp, maxHp: maxhp, pin, weapon, armorName: armor, st, qi, enemy: pendingEnemy, skills })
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

function doCombatItem(id: string): void {
  const c = combat
  const def = ITEMS[id]
  const inv = inventory.find(i => i.id === id)
  if (!c || !def || !def.effect || !inv) return
  c.useItem(def.effect, def.name)
  removeItem(id)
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
  if (c.result === 'win') {
    wolfWon = true
    markAchievement('ach_wolf_win')
    if (!skills.includes('langbu')) {
      skills.push('langbu')
      pushParagraph('你从这场搏斗里学会了一式：狼步。')
      markAchievement('ach_learn_skill')
    }
  }
  combat = null
  combatOn = false
  ui.combat.classList.remove('on')
  story.ChoosePathString(combatResume || 'wolf_after')
  combatResume = ''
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
  ui.choices.classList.remove('combat-actions')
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
  const echoIron = Boolean(story?.variablesState?.['echo_iron'])
  const endingId = ENDING_BY_ROUTE[route]
  const meta = loadMeta()
  let unlockedNow = false
  let newAchievement = false
  if (endingId && !meta.endings.includes(endingId)) {
    meta.endings.push(endingId)
    newAchievement = true
  }
  if (echoIron && !meta.achievements.includes('ach_echo_iron')) {
    meta.achievements.push('ach_echo_iron')
    newAchievement = true
  }
  if (endingId && !meta.unlockedQuestions.includes(endingId)) {
    meta.unlockedQuestions.push(endingId)
    unlockedNow = true
    if (!meta.achievements.includes('ach_unlock_q')) {
      meta.achievements.push('ach_unlock_q')
      newAchievement = true
    }
  }
  saveMeta(meta)
  const card = document.createElement('div')
  card.className = 'endcard'
  card.innerHTML = `
    <div class="ec-eyebrow">序章 · 完</div>
    <p class="ec-line">纪年：正光四年冬，怀朔。你选择了「${route}」。</p>
    <div class="ec-attrs">
      ${sheetRow('恻隐', num('huiyin'))}
      ${sheetRow('胆气', num('danqi'))}
      ${sheetRow('疑', num('yi'))}
      ${sheetRow('执念', num('zhinan'))}
    </div>
    <p class="ec-hint">${echoIron ? '未解之事：墙根下那三根铁柱。' : '未解之事：你还没有碰到什么非追不可的东西。'}</p>
    ${unlockedNow ? '<p class="ec-hint ec-unlock">周目记忆：你多记住了一个问题。下次开局，它可能被问到。</p>' : ''}
    <p class="ec-hint">M1 垂直切片到此为止。第一章等待接入。</p>
    <p class="ec-hint">已记录结局 ${meta.endings.length} / ${ENDINGS.length} · 成就 ${meta.achievements.length} / ${ACHIEVEMENTS.length}</p>
    <div class="ec-actions">
      <button class="btn primary" id="btnRestart">重新开始</button>
      <button class="btn" id="btnToCover">回到封面</button>
    </div>
  `
  ui.choices.appendChild(card)
  ui.choices.classList.add('end')
  if (newAchievement) toast('成就已记录')
  byId<HTMLButtonElement>('btnRestart').addEventListener('click', startSetup)
  byId<HTMLButtonElement>('btnToCover').addEventListener('click', () => {
    story = null
    ui.story.innerHTML = ''
    ui.choices.innerHTML = ''
    ui.choices.classList.remove('end')
    ui.combat.classList.remove('on')
    showCover()
  })
}

function next(): void {
  syncInventoryToInk()
  while (story.canContinue) {
    const text: string = story.Continue()
    const tags: string[] = story.currentTags ?? []
    handleTags(tags)
    syncInventoryToInk()
    const t = text.trim()
    if (t) pushParagraph(t)
    if (awaitingCombat || awaitingChapterQ || ended) break
  }
  if (awaitingCombat) {
    awaitingCombat = false
    startCombat()
    return
  }
  if (awaitingTrade) {
    awaitingTrade = false
    openTrade()
    return
  }
  if (awaitingChapterQ) {
    const [chapterId, resume] = awaitingChapterQ.split('-')
    awaitingChapterQ = ''
    askChapterQuestion(chapterId, resume || 'ch1_city')
    return
  }
  renderChoices()
  renderStatus()
  announceDelta()
}

function save(): void {
  if (!story) return
  localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, ink: story.state.ToJson(), day, ended, skills, inventory, money, equipped, at: Date.now() }))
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
    hideCover()
    compile()
    story.state.LoadJson(data.ink)
    day = data.day ?? 1
    ended = !!data.ended
    skills = Array.isArray(data.skills) ? data.skills : []
    inventory = Array.isArray(data.inventory) ? data.inventory : []
    money = data.money ?? { qian: 0, bo: 0, renqing: 0 }
    equipped = data.equipped ?? { weapon: 'dao', armor: '布衣' }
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


type MapNode = { id: string; name: string; x: number; y: number; desc: string }
type MapRoute = { a: string; b: string; days: number }

const MAP_NODES: MapNode[] = [
  { id: 'huaishuo', name: '怀朔', x: 18, y: 40, desc: '六镇之一。你的起点，烽燧还在。' },
  { id: 'jinyang', name: '晋阳', x: 42, y: 27, desc: '高欢的霸府。粮、马、刀都从这里出去。' },
  { id: 'luoyang', name: '洛阳', x: 62, y: 43, desc: '旧都。门阀与佛寺都在这里。' },
  { id: 'ye', name: '邺', x: 80, y: 24, desc: '河北的中心。' }
]

const MAP_ROUTES: MapRoute[] = [
  { a: 'huaishuo', b: 'jinyang', days: 6 },
  { a: 'huaishuo', b: 'luoyang', days: 12 },
  { a: 'jinyang', b: 'ye', days: 4 }
]

function nodeById(id: string): MapNode | undefined {
  return MAP_NODES.find(n => n.id === id)
}

function currentPlaceId(): string {
  return MAP_NODES.find(n => n.name === currentPlace)?.id ?? 'huaishuo'
}

function routeBetween(a: string, b: string): MapRoute | undefined {
  return MAP_ROUTES.find(r => (r.a === a && r.b === b) || (r.a === b && r.b === a))
}

function openBook(tab: 'map' | 'codex' | 'people' | 'chron'): void {
  if (!story) return
  bookTab = tab
  ui.bookModal.classList.add('on')
  ui.bookModal.setAttribute('aria-hidden', 'false')
  renderBook()
}

function closeBook(): void {
  ui.bookModal.classList.remove('on')
  ui.bookModal.setAttribute('aria-hidden', 'true')
}

function renderBook(): void {
  ui.bookModal.querySelectorAll('[data-book]').forEach(b => {
    b.classList.toggle('on', (b as HTMLElement).dataset.book === bookTab)
  })
  if (bookTab === 'map') renderMap()
  else if (bookTab === 'codex') renderCodexBook()
  else if (bookTab === 'people') renderPeopleBook()
  else renderChronBook()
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
    <p class="map-hint">当前：${currentPlace} · 第 ${num('day')} 日</p>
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
    ${route ? `<p class="map-now">从${currentPlace}去，约 ${route.days} 日。</p>` : '<p class="map-now">没有直路。</p>'}
    ${canGo ? `<button class="btn primary" id="mapGo">前往</button>` : ''}
  `
  const go = document.getElementById('mapGo') as HTMLButtonElement | null
  if (go && route) {
    go.addEventListener('click', () => {
      const before = currentPlace
      story.variablesState['day'] = num('day') + route.days
      currentPlace = n.name
      ui.place.textContent = n.name
      pushParagraph(`你从${before}上路。走了 ${route.days} 日，到了${n.name}。`)
      toast(`到了${n.name}`)
      renderMap()
      renderStatus()
    })
  }
}

function openScrapCard(name: string, meta: string, body: string, tag: string): void {
  termTag.textContent = tag
  termName.textContent = name
  termDesc.textContent = `${meta}。${body}`
  termModal.classList.add('on')
  termModal.setAttribute('aria-hidden', 'false')
}

function renderCodexBook(): void {
  const hasRubbing = inventory.some(i => i.id === 'rubbing')
  if (!hasRubbing) {
    ui.bookBody.innerHTML = `<div class="book-empty">你还没有可读的抄本。<br><span>在墙根拓下那行字之后，这里会有东西。</span></div>`
    return
  }
  const textHtml = CODEX_TEXT.map((line, i) => `<p>${line}</p>`).join('')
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
    renderCodexBook()
  })
  ui.bookBody.querySelectorAll<HTMLElement>('[data-card]').forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.card ?? ''
      const p = CODEX_PERSONS[name]
      if (p) openScrapCard(name, p.meta, p.body, p.tag)
    })
  })
}

function peopleSummaryHTML(): string {
  const yinji = String(story?.variablesState?.['yinji'] ?? '未定')
  const weaponName = WEAPONS[equipped.weapon]?.name ?? '刀'
  const equipRows = inventory.filter(inv => ITEMS[inv.id]?.slot).map(inv => {
    const def = ITEMS[inv.id]
    const active = def.slot === 'weapon' ? equipped.weapon === def.weapon : equipped.armor === def.armorName
    const btn = active ? '' : `<button class="mini" data-equip="${inv.id}">换</button>`
    return `<div class="inv-row"><span>${def.name}${active ? '（已装备）' : ''}</span>${btn}</div>`
  }).join('')
  const itemRows = inventory.map(inv => {
    const def = ITEMS[inv.id]
    if (!def) return ''
    const useBtn = def.effect ? `<button class="mini" data-use="${inv.id}">用</button>` : ''
    return `<div class="inv-row"><span>${def.name} ×${inv.count}</span>${useBtn}</div>`
  }).join('')
  const v = (k: string) => qual(Number(story?.variablesState?.[k]) || 0)
  const echoIron = Boolean(story?.variablesState?.['echo_iron'])
  const echoOld = Boolean(story?.variablesState?.['echo_old'])
  return `
    <div class="sheet-sec"><div class="sheet-h">出身</div><p>${yinji} · ${weaponName} · ${equipped.armor} · ${num('pin') || 2} 品</p></div>
    <div class="sheet-sec"><div class="sheet-h">装备</div>${equipRows || '<p>没有可换的。</p>'}</div>
    <div class="sheet-sec"><div class="sheet-h">行囊 · 钱 ${money.qian} · 帛 ${money.bo} · 人情 ${money.renqing}</div>${itemRows || '<p>空着。</p>'}</div>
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

function bindInventoryButtons(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-use]').forEach(btn => {
    btn.addEventListener('click', () => useItem(btn.dataset.use ?? ''))
  })
  root.querySelectorAll<HTMLElement>('[data-equip]').forEach(btn => {
    btn.addEventListener('click', () => equipItem(btn.dataset.equip ?? ''))
  })
}

function renderPeopleBook(): void {
  ui.bookBody.innerHTML = peopleSummaryHTML()
  bindInventoryButtons(ui.bookBody)
}

function renderChronBook(): void {
  const meta = loadMeta()
  const entries = meta.chronicle.length
    ? meta.chronicle.map(e => `<div class="chron-row">${e}</div>`).join('')
    : '<p class="book-empty">还什么都没有发生。</p>'
  const echoIron = Boolean(story?.variablesState?.['echo_iron'])
  const echoOld = Boolean(story?.variablesState?.['echo_old'])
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

function recordChronicle(): void {
  if (!story) return
  const route = String(story.variablesState['route'] ?? '')
  const d = Number(story.variablesState['day']) || 0
  const line = `正光五年春，怀朔陷。你在路上走了 ${d} 日，往${route || '南'}去。`
  const meta = loadMeta()
  if (meta.chronicle[meta.chronicle.length - 1] === line) return
  meta.chronicle.push(line)
  saveMeta(meta)
}

function boot(): void {
  ui.btnSave.addEventListener('click', save)
  ui.btnLoad.addEventListener('click', load)
  ui.btnStart.addEventListener('click', startSetup)
  ui.btnContinue.addEventListener('click', () => {
    hideCover()
    load()
  })
  ui.btnBook.addEventListener('click', () => openBook('map'))
  ui.bookModal.querySelectorAll<HTMLElement>('[data-book]').forEach(btn => {
    btn.addEventListener('click', () => {
      bookTab = (btn.dataset.book as 'map' | 'codex' | 'people' | 'chron') ?? 'map'
      renderBook()
    })
  })
  byId<HTMLElement>('bookClose').addEventListener('click', closeBook)
  ui.btnCollection.addEventListener('click', openAchievements)
  byId<HTMLElement>('sheetBg').addEventListener('click', closeSheet)
  byId<HTMLElement>('sheetClose').addEventListener('click', closeSheet)
  byId<HTMLElement>('tradeBg').addEventListener('click', closeTrade)
  byId<HTMLElement>('tradeClose').addEventListener('click', closeTrade)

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
    if (e.key === 'Escape') {
      if (ui.tradeModal.classList.contains('on')) {
        closeTrade()
        return
      }
      closeTerm()
      closeSheet()
      closeBook()
    }
  })

  const hasSave = !!localStorage.getItem(SAVE_KEY)
  ui.btnContinue.style.display = hasSave ? '' : 'none'
  showCover()
}

boot()
