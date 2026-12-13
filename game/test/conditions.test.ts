import { describe, expect, it } from "vitest";
import { evalCondition, outcomeOfDelta, riskDelta } from "../src/conditions";

describe("条件判定", () => {
  it("信与疑可以同时达标", () => {
    expect(evalCondition("xin>=5 && yi>=5", { xin: 5, yi: 5 })).toBe(true);
  });

  it("支持任一、取反与裸变量", () => {
    expect(evalCondition("danqi>=5 || shigu>=5", { danqi: 2, shigu: 6 })).toBe(true);
    expect(evalCondition("!echo_iron", { echo_iron: false })).toBe(true);
    expect(evalCondition("echo_iron", { echo_iron: true })).toBe(true);
  });

  it("差值 −4、−3、−1、0 分别为败、勉强、勉强、成", () => {
    expect(outcomeOfDelta(-4)).toBe("fail");
    expect(outcomeOfDelta(-3)).toBe("narrow");
    expect(outcomeOfDelta(-1)).toBe("narrow");
    expect(outcomeOfDelta(0)).toBe("success");
  });

  it("风险判定按 d20 加属性与品级计算", () => {
    expect(riskDelta(10, 4, 2, 3)).toBe(1);
    expect(outcomeOfDelta(riskDelta(5, 2, 0, 4))).toBe("fail");
  });
});
