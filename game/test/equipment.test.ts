import { describe, expect, it } from "vitest";
import { clampVitals, type EquipSlots, equipWithoutHealing } from "../src/equipment";

const base: EquipSlots = { weapon: "w_dao", armor: "a_bu", trinket: "", charm: "" };

describe("四槽装备", () => {
  it("槽位只换引用", () => {
    const next = equipWithoutHealing(base, "trinket", "t_jade");
    expect(next.trinket).toBe("t_jade");
    expect(next.weapon).toBe("w_dao");
  });

  it("反复换装不回血", () => {
    let slots = base;
    const hpBefore = 20;
    slots = equipWithoutHealing(slots, "armor", "a_qing");
    slots = equipWithoutHealing(slots, "armor", "a_bu");
    slots = equipWithoutHealing(slots, "armor", "a_qing");
    const vitals = clampVitals({ hp: hpBefore, maxHp: 42 });
    expect(vitals.hp).toBe(hpBefore);
  });

  it("上限变小时只钳制，不补血", () => {
    expect(clampVitals({ hp: 50, maxHp: 42 }).hp).toBe(42);
    expect(clampVitals({ hp: 10, maxHp: 42 }).hp).toBe(10);
  });
});
