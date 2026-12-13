import { ACHIEVEMENTS, ENDINGS } from '../data/achievements'
import { recordEnding } from '../meta'
import { game, inkVar, num } from '../state.svelte'
import { choose } from '../story'
import { byId, scrollToElement, toast, ui } from './dom'
import { pushChosen } from './log'
import { backToCover } from './session'
import { startSetup } from './opening/setup'
import { sheetRow } from './format'

// 正文下方的选项按钮；章节结束时换成结算卡

export function renderChoices(): void {
  ui.choices.innerHTML = ''
  ui.choices.classList.remove('moves')
  ui.choices.classList.remove('combat-actions')
  if (game.ended) {
    renderEnd()
    return
  }
  const choices: any[] = game.story.currentChoices ?? []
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
      choose(i)
      scrollToElement(echo, 'smooth')
    })
    ui.choices.appendChild(b)
  }
}

function renderEnd(): void {
  const route = String(inkVar('route') ?? '')
  const echoIron = Boolean(inkVar('echo_iron'))
  const { meta, unlockedNow, newAchievement } = recordEnding(route, echoIron)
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
  byId<HTMLButtonElement>('btnToCover').addEventListener('click', backToCover)
}
