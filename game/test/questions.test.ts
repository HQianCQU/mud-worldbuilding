import { describe, expect, it } from "vitest";
import { pickQuestions, QUESTIONS } from "../src/data/questions";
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

describe("题池规模与随机性", () => {
  it("全局题至少 16 道，章节题各至少 5 道", () => {
    expect(QUESTIONS.filter(q => q.chapter === "global").length).toBeGreaterThanOrEqual(16);
    for (const chapter of ["ch1", "ch2", "ch3"]) {
      expect(QUESTIONS.filter(q => q.chapter === chapter).length).toBeGreaterThanOrEqual(5);
    }
  });

  it("不同种子会抽出不同组合", () => {
    seedRng(1);
    const a = pickQuestions(3, "global", []).map(q => q.id);
    seedRng(2);
    const b = pickQuestions(3, "global", []).map(q => q.id);
    expect(a).not.toEqual(b);
  });
});

describe("章首题池", () => {
  it("第二、三章都有题", () => {
    for (const chapter of ["ch1", "ch2", "ch3"]) {
      expect(QUESTIONS.some(q => q.chapter === chapter), chapter).toBe(true);
    }
  });
});
