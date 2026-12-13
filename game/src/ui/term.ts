import { GLOSSARY } from '../data/glossary'
import { closeModal, openModal, ui } from './dom'

// 名词解释弹层；抄本里的人物小卡也借用它

export function openTerm(name: string): void {
  const t = GLOSSARY[name]
  if (!t) return
  ui.termTag.textContent = t.tag ?? ''
  ui.termName.textContent = t.title
  ui.termDesc.textContent = t.body
  openModal(ui.termModal)
}

export function openScrapCard(name: string, meta: string, body: string, tag: string): void {
  ui.termTag.textContent = tag
  ui.termName.textContent = name
  ui.termDesc.textContent = `${meta}。${body}`
  openModal(ui.termModal)
}

export function closeTerm(): void {
  closeModal(ui.termModal)
}
