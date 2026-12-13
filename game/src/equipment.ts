/** 四个装备槽：兵刃、护具、饰物、随身奇物。槽位只引用实例，不复制实物。 */

export type EquipSlots = {
  weapon: string;
  armor: string;
  trinket: string;
  charm: string;
};

export type Vitals = { hp: number; maxHp: number };

/** 换槽不回血；只在换装后按当前上限钳制，避免上限变化留下超量。 */
export function equipWithoutHealing(slots: EquipSlots, slot: keyof EquipSlots, id: string): EquipSlots {
  return { ...slots, [slot]: id };
}

/** 卸下后按上限钳制当前值，不回血。 */
export function clampVitals(vitals: Vitals): Vitals {
  return { ...vitals, hp: Math.min(vitals.hp, vitals.maxHp) };
}
