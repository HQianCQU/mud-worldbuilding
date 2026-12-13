import { describe, expect, it } from "vitest";
import { pickQuestions } from "../src/data/questions";
import { seedRng } from "../src/random";

describe("开局问题池", () => {
  it("同种子抽出同一组题", () => {
    seedRng(42);
    const a = pickQuestions(3, "global", []).map(q => q.id);
    seedRng(42);
    const b = pickQuestions(3, "global", []).map(q => q.id);
    expect(b).toEqual(a);
  });

  it("抽出的题主题不重复", () => {
    seedRng(9);
    const themes = pickQuestions(3, "global", []).map(q => q.theme);
    expect(new Set(themes).size).toBe(themes.length);
  });
});
