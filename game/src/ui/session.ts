import { loadMeta } from '../meta'
import { applySave, hasSave, readSave, writeSave } from '../save'
import { game } from '../state.svelte'
import { compileStory, next } from '../story'
import { resetCombat } from './combat'
import { toast, ui } from './dom'
import { pushParagraph } from './log'
import { resetStatsBaseline } from './status'

// 一局的开始与结束：封面、重新编译剧本、存档读档、回封面

export function showCover(): void {
  ui.setup.classList.add('off')
  ui.cover.classList.remove('off')
  ui.btnContinue.style.display = hasSave() ? '' : 'none'
  const meta = loadMeta()
  ui.coverMeta.textContent = meta.unlockedQuestions.length
    ? `已记住 ${meta.unlockedQuestions.length} 个问题`
    : ''
}

export function hideCover(): void {
  ui.cover.classList.add('off')
}

/** 编译新剧本，清掉战斗、行记和选项。开新局和读档前都要走一遍。 */
export function freshStory(): void {
  compileStory()
  resetCombat()
  ui.story.innerHTML = ''
  ui.choices.innerHTML = ''
  ui.choices.classList.remove('end')
  ui.choices.classList.remove('moves')
  ui.choices.classList.remove('combat-actions')
  resetStatsBaseline()
}

export function saveGame(): void {
  if (!game.story) return
  writeSave()
  toast('已存档')
}

export function loadGame(): void {
  const raw = readSave()
  if (!raw) {
    toast('没有存档')
    return
  }
  try {
    const data = JSON.parse(raw)
    hideCover()
    freshStory()
    applySave(data)
    resetStatsBaseline()
    ui.story.innerHTML = ''
    pushParagraph('（读取存档）')
    next()
    toast('已读档')
  } catch (e) {
    toast('读档失败')
    console.error(e)
  }
}

export function backToCover(): void {
  game.story = null
  ui.story.innerHTML = ''
  ui.choices.innerHTML = ''
  ui.choices.classList.remove('end')
  ui.combat.classList.remove('on')
  showCover()
}
