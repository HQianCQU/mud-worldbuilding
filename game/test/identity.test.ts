import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS, ENDINGS } from "../src/data/achievements";
import { FIRST_HEIRLOOM, POINT_SOURCES, XIANGZHONG } from "../src/data/identity";
import { ITEMS } from "../src/data/items";

describe("六镇卷身份与奖励配置", () => {
  it("显现条件与两项补缺齐全，点价合计 7", () => {
    expect(XIANGZHONG.witnessed.length).toBeGreaterThanOrEqual(3);
    expect(XIANGZHONG.supplements).toHaveLength(2);
    const sum = XIANGZHONG.supplements.reduce((n, s) => n + s.pointCost, 0);
    expect(sum).toBe(XIANGZHONG.pointPrice);
    expect(sum).toBe(7);
  });

  it("补缺证物都已登记为物品", () => {
    for (const s of XIANGZHONG.supplements) {
      expect(ITEMS[s.evidenceItemId], s.evidenceItemId).toBeTruthy();
    }
  });

  it("免费提示与成就来源存在", () => {
    expect(XIANGZHONG.freeHint.length).toBeGreaterThan(10);
    expect(ACHIEVEMENTS.some(a => a.id === XIANGZHONG.achievementId)).toBe(true);
  });

  it("首件传家物挂在已实装结局上", () => {
    const ending = ENDINGS.find(e => e.id === FIRST_HEIRLOOM.unlockEnding);
    expect(ending?.implemented).toBe(true);
  });

  it("首周目点数上限足够支付身份点价", () => {
    const max = POINT_SOURCES.reduce((n, s) => n + s.points, 0);
    expect(max).toBeGreaterThanOrEqual(XIANGZHONG.pointPrice);
  });
});
