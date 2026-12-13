import { describe, expect, it } from "vitest";
import { attemptLearn, canLearn, learn, type LearnState } from "../src/progression";

function fresh(): LearnState {
  return { known: ["hengzhan"], learnedAt: {} };
}

describe("师承成长", () => {
  it("重复学习不会复制技能", () => {
    const state = fresh();
    expect(learn("hengzhan", state, 1).ok).toBe(false);
    expect(state.known).toEqual(["hengzhan"]);
  });

  it("缺前置不能学", () => {
    const state: LearnState = { known: [], learnedAt: {} };
    expect(canLearn("langbu", state, 1).ok).toBe(false);
  });

  it("旧伤冷却跨日生效", () => {
    const state = fresh();
    expect(attemptLearn("langbu", state, 1, false).ok).toBe(false);
    expect(canLearn("langbu", state, 2).ok).toBe(false);
    expect(canLearn("langbu", state, 5).ok).toBe(true);
  });
});
