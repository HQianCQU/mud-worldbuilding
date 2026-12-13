// 显示用的小工具

/** 隐藏属性只给说法，不给数字。 */
export function qual(v: number): string {
  if (v >= 7) return '很重'
  if (v >= 5) return '明显'
  if (v >= 3) return '有一些'
  return '几乎不计'
}

/** 章末结算卡里的一行性情。 */
export function sheetRow(name: string, v: number): string {
  return `<div class="sheet-row"><span>${name}</span><b>${qual(v)}</b></div>`
}
