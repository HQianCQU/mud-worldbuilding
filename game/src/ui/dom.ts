export const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T

/** index.html 里会被脚本改动的元素。 */
export const ui = {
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
  cDist: byId<HTMLElement>('cDist'),
  termModal: byId<HTMLElement>('termModal'),
  termTag: byId<HTMLElement>('termTag'),
  termName: byId<HTMLElement>('termName'),
  termDesc: byId<HTMLElement>('termDesc')
}

export function openModal(el: HTMLElement): void {
  el.classList.add('on')
  el.setAttribute('aria-hidden', 'false')
}

export function closeModal(el: HTMLElement): void {
  el.classList.remove('on')
  el.setAttribute('aria-hidden', 'true')
}

export function toast(msg: string): void {
  ui.toast.textContent = msg
  ui.toast.classList.add('show')
  window.setTimeout(() => ui.toast.classList.remove('show'), 1600)
}

/** 让状态条闪一下。 */
export function pulse(el: HTMLElement): void {
  el.classList.remove('pulse')
  void el.offsetWidth
  el.classList.add('pulse')
  window.setTimeout(() => el.classList.remove('pulse'), 620)
}

/** 滚到元素处，给顶栏留出位置。 */
export function scrollToElement(target: HTMLElement, behavior: ScrollBehavior = 'smooth'): void {
  const top = target.getBoundingClientRect().top + window.scrollY - 74
  window.scrollTo({ top: Math.max(0, top), behavior })
}

export function pct(v: number, max: number): string {
  if (!max) return '0%'
  return Math.max(0, Math.min(100, (v / max) * 100)) + '%'
}
