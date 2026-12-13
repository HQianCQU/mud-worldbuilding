import type { WeaponId } from '../combat'
import { START_KITS } from '../data/items'
import {
  BASE_ATTRS, ORIGINS, feedbackLine, pickChapterQuestion, pickQuestions,
  type AttrKey, type Deltas, type Origin, type Question
} from '../data/questions'
import { ORIGIN_SKILL } from '../data/skills'
import { loadMeta } from '../meta'
import { game, resetRun, setInkVar } from '../state.svelte'
import { jumpTo, next } from '../story'
import { ui } from './dom'
import { pushParagraph } from './log'
import { freshStory, hideCover } from './session'

// 开局准备（章首背景、出身、随机三问）与章首一问，共用 #setup 这一屏

type SetupStep = { kind: 'intro' } | { kind: 'origin' } | { kind: 'q'; q: Question }

let steps: SetupStep[] = []
let index = 0
let attrs: Record<AttrKey, number> = { ...BASE_ATTRS }
let origin: Origin | null = null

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

export function startSetup(): void {
  hideCover()
  steps = [
    { kind: 'intro' },
    { kind: 'origin' },
    ...pickQuestions(3, 'global', loadMeta().unlockedQuestions).map(q => ({ kind: 'q' as const, q }))
  ]
  index = 0
  attrs = { ...BASE_ATTRS }
  origin = null
  resetRun()
  ui.setup.classList.remove('off')
  renderStep()
}

function renderStep(): void {
  const step = steps[index]
  ui.setupProgress.textContent = `序章准备 · ${index + 1} / ${steps.length}`
  ui.setupFeedback.textContent = ''
  ui.setupFeedback.classList.remove('on')
  ui.setupChoices.innerHTML = ''
  ui.setupText.innerHTML = ''

  if (step.kind === 'intro') {
    ui.setupText.innerHTML = `
      <p>北魏正光四年（523），北方六镇连年饥荒。朝廷迁都洛阳已三十年，镇民仍是军户，世代当兵，不能改行。</p>
      <p>这一年冬天，沃野镇有人杀了镇将。雪下到第三天。</p>
      <p>你十六岁，在怀朔镇第三烽燧上守夜。</p>`
    setupButton('继续', () => advance())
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

function showFeedback(text: string): void {
  ui.setupFeedback.textContent = text
  ui.setupFeedback.classList.add('on')
  ui.setupChoices.innerHTML = ''
  setupButton('继续', () => advance())
}

function chooseOrigin(o: Origin): void {
  origin = o
  applyDeltas(attrs, o.deltas)
  showFeedback(`${feedbackLine(o.deltas)}　${o.desc}`)
}

function chooseOption(deltas: Deltas, feedback: string): void {
  applyDeltas(attrs, deltas)
  showFeedback(`${feedbackLine(deltas)}　${feedback}`)
}

function advance(): void {
  index++
  if (index >= steps.length) {
    finishSetup()
    return
  }
  renderStep()
}

/** 三问答完：编译剧本，写入属性、出身、技能和初始行囊，开始序章。 */
function finishSetup(): void {
  ui.setup.classList.add('off')
  try {
    freshStory()
    for (const key of Object.keys(attrs) as AttrKey[]) {
      setInkVar(key, attrs[key])
    }
    if (origin) {
      setInkVar('yinji', origin.name)
      setInkVar('weapon', origin.weapon)
      setInkVar('armor', origin.armor)
      setInkVar('pin', origin.pin)
      const startSkill = ORIGIN_SKILL[origin.id]
      game.skills = startSkill ? [startSkill] : []
      if (attrs.yi >= 6) game.skills.push('shiting')

      game.equipped = { weapon: origin.weapon as WeaponId, armor: origin.armor }
      const kit = START_KITS[origin.id]
      if (kit) {
        game.inventory = kit.items.map(i => ({ ...i }))
        game.money = { qian: kit.qian, bo: kit.bo, renqing: kit.renqing }
      }
    }
    next()
  } catch (e) {
    console.error(e)
    pushParagraph('启动失败：' + String((e as Error).message ?? e))
  }
}

/** 章首一问：剧本里 `# await_chapter_question:章-回到的节点` 触发，答完跳回 resume。 */
export function askChapterQuestion(chapterId: string, resume: string): void {
  const q = pickChapterQuestion(chapterId, loadMeta().unlockedQuestions)
  if (!q || !resume) {
    if (resume) jumpTo(resume)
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
        const cur = Number(game.story.variablesState[key]) || 0
        setInkVar(key, Math.max(0, Math.min(10, cur + delta)))
      }
      ui.setupFeedback.textContent = `${feedbackLine(opt.deltas)}　${opt.feedback}`
      ui.setupFeedback.classList.add('on')
      ui.setupChoices.innerHTML = ''
      setupButton('继续', () => {
        ui.setup.classList.add('off')
        jumpTo(resume)
      })
    })
  }
}
