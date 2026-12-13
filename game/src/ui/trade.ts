import { ITEMS, TRADE_GOODS } from '../data/items'
import { addItem } from '../inventory'
import { game } from '../state.svelte'
import { jumpTo } from '../story'
import { closeModal, openModal, toast, ui } from './dom'

// 货郎交易弹层。目前只有序章天亮时这一处，关掉后回到 dawn_choices。

function renderTrade(): void {
  const { money } = game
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
      if (game.money.qian < g.price) {
        toast('钱不够')
        return
      }
      game.money.qian -= g.price
      addItem(g.id)
      renderTrade()
      toast(`买了${def.name}`)
    })
    row.append(info, btn)
    ui.tradeList.appendChild(row)
  }
}

export function openTrade(): void {
  renderTrade()
  openModal(ui.tradeModal)
}

export function isTradeOpen(): boolean {
  return ui.tradeModal.classList.contains('on')
}

export function closeTrade(): void {
  closeModal(ui.tradeModal)
  jumpTo('dawn_choices')
}
