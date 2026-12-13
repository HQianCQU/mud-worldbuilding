import './style.css'
import { bindView } from './story'
import { closeBook, openBook, switchBookTab, type BookTab } from './ui/book'
import { renderChoices } from './ui/choices'
import { combatHud, startCombat } from './ui/combat'
import { byId, ui } from './ui/dom'
import { pushParagraph } from './ui/log'
import { hideCover, loadGame, saveGame, showCover } from './ui/session'
import { askChapterQuestion, startSetup } from './ui/setup'
import { closeSheet, openAchievements } from './ui/sheet'
import { announceDelta, renderStatus } from './ui/status'
import { closeTerm, openTerm } from './ui/term'
import { closeTrade, isTradeOpen, openTrade } from './ui/trade'

// 入口：把剧情驱动接到界面上，绑定全局按钮和快捷键

bindView({
  paragraph: pushParagraph,
  scene: name => { ui.place.textContent = name },
  combatHud,
  startCombat,
  openTrade,
  chapterQuestion: askChapterQuestion,
  idle: () => {
    renderChoices()
    renderStatus()
    announceDelta()
  }
})

function boot(): void {
  ui.btnSave.addEventListener('click', saveGame)
  ui.btnLoad.addEventListener('click', loadGame)
  ui.btnStart.addEventListener('click', startSetup)
  ui.btnContinue.addEventListener('click', () => {
    hideCover()
    loadGame()
  })
  ui.btnBook.addEventListener('click', () => openBook('map'))
  ui.bookModal.querySelectorAll<HTMLElement>('[data-book]').forEach(btn => {
    btn.addEventListener('click', () => switchBookTab((btn.dataset.book as BookTab) ?? 'map'))
  })
  byId<HTMLElement>('bookClose').addEventListener('click', closeBook)
  ui.btnCollection.addEventListener('click', openAchievements)
  byId<HTMLElement>('sheetBg').addEventListener('click', closeSheet)
  byId<HTMLElement>('sheetClose').addEventListener('click', closeSheet)
  byId<HTMLElement>('tradeBg').addEventListener('click', closeTrade)
  byId<HTMLElement>('tradeClose').addEventListener('click', closeTrade)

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
  byId<HTMLElement>('termBg').addEventListener('click', closeTerm)
  byId<HTMLElement>('termClose').addEventListener('click', closeTerm)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (isTradeOpen()) {
        closeTrade()
        return
      }
      closeTerm()
      closeSheet()
      closeBook()
    }
  })

  showCover()
}

boot()
