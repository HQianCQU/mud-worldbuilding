import { describe, expect, it } from "vitest";
import { createSurvival, settleOnce, type SurvivalState } from "../src/survival";

describe("生存结算去重", () => {
  it("同一寒夜只结算一次", () => {
    const state = createSurvival();
    let hp = 40;
    const cold = () => {
      hp -= 5;
    };
    expect(settleOnce(state, "cold-night-1", cold)).toBe(true);
    expect(settleOnce(state, "cold-night-1", cold)).toBe(false);
    expect(hp).toBe(35);
  });

  it("读档恢复已结算列表后仍不重复", () => {
    const saved: SurvivalState = { settled: ["cold-night-1"] };
    let hp = 40;
    expect(settleOnce(saved, "cold-night-1", () => {
      hp -= 5;
    })).toBe(false);
    expect(hp).toBe(40);
  });
});
