import { GLOSSARY } from '../data/glossary'
import { ui } from './dom'

// 行记：正文区一段段往下加的文字

const TERMS = Object.keys(GLOSSARY).sort((a, b) => b.length - a.length)

/** 把文本里的名词换成可点开解释的金色词。 */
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

export function pushParagraph(text: string): void {
  const p = document.createElement('p')
  const speech = /^["「『]/.test(text) || /["」』]$/.test(text)
  p.className = speech ? 'para speech' : 'para'
  p.appendChild(renderInline(text))
  ui.story.appendChild(p)
}

/** 选择回声：“你选择了：……” */
export function pushChosen(text: string): HTMLElement {
  const p = document.createElement('p')
  p.className = 'chosen'
  p.textContent = `你选择了：${text}`
  ui.story.appendChild(p)
  return p
}

/** 数值变化提示：〔气血 -3〕 */
export function pushDelta(text: string, bad: boolean): void {
  const p = document.createElement('p')
  p.className = 'delta ' + (bad ? 'bad' : 'good')
  p.textContent = `〔${text}〕`
  ui.story.appendChild(p)
}

export function pushCombatLog(text: string): HTMLElement {
  const p = document.createElement('p')
  p.className = 'para combatlog'
  p.appendChild(renderInline(text))
  ui.story.appendChild(p)
  return p
}
