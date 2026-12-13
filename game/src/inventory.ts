import { type ItemDef, ITEMS } from "./data/items";
import { game, num, setInkVar } from "./state.svelte";

export function addItem(id: string, count = 1): void {
  const inv = game.inventory.find(i => i.id === id);
  if (inv) { inv.count += count; }
  else { game.inventory.push({ id, count }); }
}

export function removeItem(id: string, count = 1): void {
  const inv = game.inventory.find(i => i.id === id);
  if (!inv) { return; }
  inv.count -= count;
  if (inv.count <= 0) { game.inventory = game.inventory.filter(i => i.id !== id); }
}

/** 换上一件装备（兵刃/护具/饰物/随身奇物）。换装不回血。 */
export function equip(id: string): ItemDef | null {
  const def = ITEMS[id];
  if (!def || !def.slot) { return null; }
  if (def.slot === "weapon" && def.weapon) {
    game.equipped.weapon = def.weapon;
    setInkVar("weapon", def.weapon);
  } else if (def.slot === "armor" && def.armorName) {
    game.equipped.armor = def.armorName;
    setInkVar("armor", def.armorName);
  } else if (def.slot === "trinket") {
    game.equipped.trinket = def.id;
  } else if (def.slot === "charm") {
    game.equipped.charm = def.id;
  }
  return def;
}

/** 在战斗外用掉一件消耗品，效果直接加到 ink 变量上。不能用时返回 null。 */
export function consume(id: string): ItemDef | null {
  const def = ITEMS[id];
  const inv = game.inventory.find(i => i.id === id);
  if (!def || !inv || !def.effect) { return null; }
  const ef = def.effect;
  if (ef.hp) { setInkVar("hp", Math.min(num("maxhp"), num("hp") + ef.hp)); }
  if (ef.st) { setInkVar("st", Math.min(num("maxst"), num("st") + ef.st)); }
  if (ef.qi) { setInkVar("qi", Math.min(num("maxqi"), num("qi") + ef.qi)); }
  removeItem(id);
  return def;
}

/** 把钱和几样关键物品写进 ink，剧本里的条件选项靠它们判断。 */
export function syncInventoryToInk(): void {
  if (!game.story) { return; }
  setInkVar("qian", game.money.qian);
  setInkVar("has_food", game.inventory.some(i => i.id === "food") ? 1 : 0);
  setInkVar("has_fire", game.inventory.some(i => i.id === "fire") ? 1 : 0);
  setInkVar("has_med", game.inventory.some(i => i.id === "medicine") ? 1 : 0);
}
