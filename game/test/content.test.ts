import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { validateInkSource } from "../src/ink-content";

function read(path: string): string {
  return readFileSync(fileURLToPath(new URL(path, import.meta.url)), "utf8");
}

function issuesOf(fixture: string): string {
  return validateInkSource(read(`./fixtures/${fixture}`)).join("\n");
}

describe("剧本内容校验", () => {
  it("当前 story.ink 没有内容错误", () => {
    expect(validateInkSource(read("../content/story.ink"))).toEqual([]);
  });

  it("未知标签报出行号与段名", () => {
    const text = issuesOf("bad-unknown-tag.ink");
    expect(text).toContain("未知标签 #mystery");
    expect(text).toContain("story.ink:3");
    expect(text).toContain("段 start");
  });

  it("缺失物品会失败", () => {
    expect(issuesOf("bad-missing-item.ink")).toContain("未登记物品 \"not_real\"");
  });

  it("悬空返回段会失败", () => {
    expect(issuesOf("bad-dangling.ink")).toContain("悬空返回段 \"no_such_knot\"");
  });

  it("无出口分支会失败", () => {
    expect(issuesOf("bad-no-exit.ink")).toContain("无出口分支");
  });

  it("循环依赖会失败", () => {
    expect(issuesOf("bad-cycle.ink")).toContain("循环依赖");
  });

  it("枢纽没有推进出口会失败", () => {
    expect(issuesOf("bad-hub.ink")).toContain("没有 # exit 推进出口");
  });

  it("同段多个等待标签会失败", () => {
    expect(issuesOf("bad-multi-wait.ink")).toContain("多个等待标签");
  });
});

import { agreement, dispatches, uses } from "../src/data/dispatches";
import { segments } from "../src/data/glossary";
import { validateJournal } from "../src/ink-content";
describe("年表跨表校验", () => {
  const source = read("../content/story.ink");
  it("普通见闻和多用途可并存", () => expect(validateJournal(source)).toEqual([]));
  it("重复段", () => expect(validateJournal(source, [...segments, segments[0]]).join()).toContain("重复"));
  it("缺揭示条件", () => expect(validateJournal(source, [{ ...segments[0], gate: "" }]).join()).toContain("揭示"));
  it("悬空更正", () =>
    expect(validateJournal(source, segments, dispatches.filter(e => e.occurrenceId !== "missing")).join()).toContain(
      "旁证悬空",
    ));
  it("用途缺少交互", () => expect(validateJournal(source.replace("act:give", "act:none")).join()).toContain("give"));
  it("可用线索没有用途", () => expect(validateJournal(source, segments, dispatches, []).join()).toContain("缺少用途"));
  it("纯术语生成见闻", () => expect(validateJournal(source + "\n# observe:沃野").join()).toContain("纯术语"));
  it("缺解除依据", () => expect(validateJournal(source.replace("observe:release", "")).join()).toContain("解除"));
  it("承诺悬空", () =>
    expect(validateJournal(source, segments, dispatches, uses, { ...agreement, evidence: "missing" }).join()).toContain(
      "承诺依据",
    ));
});

import { Compiler } from "inkjs/full";
import { buildChoiceViews, preview } from "../src/choices-filter";
import { newJournal, recordObservation } from "../src/journal";
it("编译后的真实选项在点选前可读条件与代价，指认必须有本局回执", () => {
  const story = new Compiler(read("../content/story.ink")).Compile();
  const j = newJournal();
  function at(path: string) {
    story.ChoosePathString(path);
    while (story.canContinue) { story.Continue(); }
    return buildChoiceViews(story.currentChoices, {
      yi: 1,
      ...Object.fromEntries(j.knowledge.map(k => ["knows_" + k, true])),
    })
      .map(c => preview(c, j, 0, () => false));
  }
  const city = at("ch1_city");
  expect(city.some(c => c.text.includes("铁柱"))).toBe(false);
  expect(city.find(c => c.id === "city_bribe")?.ways).toContain("10 钱");
  j.notes["粮车去向"] = "receipt";
  expect(at("ch1_post").find(c => c.id === "accuse")?.reason).toBeTruthy();
  expect(at("inquiry").some(c => c.id === "accuse")).toBe(false);
  recordObservation(j, dispatches.find(e => e.occurrenceId === "receipt")!);
  expect(at("inquiry").find(c => c.id === "accuse")?.reason).toBe("");
  expect(at("present").find(c => c.id === "give")?.reason).toBeTruthy();
});
