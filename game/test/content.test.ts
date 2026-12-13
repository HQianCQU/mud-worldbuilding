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

  it("同段多个等待标签会失败", () => {
    expect(issuesOf("bad-multi-wait.ink")).toContain("多个等待标签");
  });
});
