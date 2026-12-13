import './style.css'
import { mount } from 'svelte'
import { bindView } from './story'
import Overlays from './ui/Overlays.svelte'
import Opening from './ui/opening/Opening.svelte'
import { closeBook, openBook } from './ui/book/state.svelte'
import ChoiceBar from './ui/choices/ChoiceBar.svelte'
import { showChoices } from './ui/choices/state.svelte'
import CombatHud from './ui/combat/CombatHud.svelte'
import { combatHud, startCombat } from './ui/combat/state.svelte'
import { byId, ui } from './ui/dom'
import { pushParagraph } from './ui/log'
import { askChapterQuestion } from './ui/opening/setup'
import { showCover } from './ui/opening/state.svelte'
import { loadGame, saveGame } from './ui/session'
import {
  closeAchievements, closeTerm, closeTrade, openTerm, openTrade, trade
} from './ui/modals/state.svelte'
import { announceDelta, renderStatus } from './ui/status'

// 入口：把剧情驱动接到界面上，绑定全局按钮和快捷键

bindView({
  paragraph: pushParagraph,
  scene: name => { ui.place.textContent = name },
  combatHud,
  startCombat,
  openTrade,
  chapterQuestion: askChapterQuestion,
  idle: () => {
    showChoices()
    renderStatus()
    announceDelta()
  }
})

function boot(): void {
  const app = byId('app')
  mount(Opening, { target: app, anchor: app.firstChild ?? undefined })
  mount(ChoiceBar, { target: app, anchor: byId('status') })
  mount(CombatHud, { target: app, anchor: byId('toast') })
  mount(Overlays, { target: app })

  ui.btnSave.addEventListener('click', saveGame)
  ui.btnLoad.addEventListener('click', loadGame)
  ui.btnBook.addEventListener('click', () => openBook('map'))

  // 正文里的金色名词：点击或回车打开解释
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
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (trade.open) {
        closeTrade()
        return
      }
      closeTerm()
      closeAchievements()
      closeBook()
    }
  })

  showCover()
}

boot()
