import type { WeaponId } from './combat'

export type InvItem = { id: string; count: number }
export type Money = { qian: number; bo: number; renqing: number }
export type Equipped = { weapon: WeaponId; armor: string }

/**
 * 本局状态。剧情里的属性、气血、天数等存在 ink 变量里（用 num / inkVar 读），
 * ink 管不到的东西放在这里。
 */
export const game = {
  story: null as any,
  day: 1,
  ended: false,
  skills: [] as string[],
  inventory: [] as InvItem[],
  money: { qian: 0, bo: 0, renqing: 0 } as Money,
  equipped: { weapon: 'dao', armor: '布衣' } as Equipped
}

/** 新开一局时清空技能、行囊、钱和装备。 */
export function resetRun(): void {
  game.skills = []
  game.inventory = []
  game.money = { qian: 0, bo: 0, renqing: 0 }
  game.equipped = { weapon: 'dao', armor: '布衣' }
}

/** 读一个 ink 变量；没有剧本时为 undefined。 */
export function inkVar(key: string): unknown {
  return game.story?.variablesState?.[key]
}

/** 读一个 ink 数值变量；没有剧本或不是数字时为 0。 */
export function num(key: string): number {
  const v = inkVar(key)
  return typeof v === 'number' ? v : 0
}

export function setInkVar(key: string, value: unknown): void {
  game.story.variablesState[key] = value
}
