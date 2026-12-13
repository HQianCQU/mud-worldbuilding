import { describe, expect, it } from "vitest";
import { buildChoiceViews } from "../src/choices-filter";

const raw = [
  { text: "报上出身", tags: ["act:city_report", "way:势"] },
  { text: "绕到城墙背面", tags: ["require:yi>=6", "act:city_secret"] },
  { text: "翻墙进城", tags: ["act:city_climb"] },
];

describe("秘密选项过滤", () => {
  it("条件不满足时整项隐藏，不占位", () => {
    const views = buildChoiceViews(raw, { yi: 2 });
    expect(views.map(v => v.text)).toEqual(["报上出身", "翻墙进城"]);
    expect(views.some(v => v.text.includes("绕到"))).toBe(false);
  });

  it("隐藏项不影响原索引映射", () => {
    const views = buildChoiceViews(raw, { yi: 2 });
    const climb = views.find(v => v.id === "city_climb");
    expect(climb?.index).toBe(2);
  });

  it("条件满足时出现，且带稳定动作标识", () => {
    const views = buildChoiceViews(raw, { yi: 6 });
    expect(views.map(v => v.id)).toEqual(["city_report", "city_secret", "city_climb"]);
  });

  it("echo 标签单独拆出选择回声", () => {
    const views = buildChoiceViews([{ text: "核对粮簿", tags: ["echo:你把名字对上了。"] }], {});
    expect(views[0].echo).toBe("你把名字对上了。");
  });

  it("chapter 标签单独拆出章节名", () => {
    const views = buildChoiceViews([{ text: "进怀朔", tags: ["chapter:开始第一章"] }], {});
    expect(views[0].text).toBe("进怀朔");
    expect(views[0].chapter).toBe("开始第一章");
  });

  it("been 标签按事实标记已去过", () => {
    const views = buildChoiceViews([{ text: "往北门墙根走", tags: ["been:town_wall"] }], { town_wall: true });
    expect(views[0].been).toBe(true);
    const notYet = buildChoiceViews([{ text: "往北门墙根走", tags: ["been:town_wall"] }], {});
    expect(notYet[0].been).toBe(false);
  });

  it("没有 act 标签时按文本生成稳定 id，重复文本也能区分", () => {
    const views = buildChoiceViews([{ text: "等" }, { text: "等" }], {});
    expect(views[0].id).not.toBe(views[1].id);
    expect(views[0].index).toBe(0);
    expect(views[1].index).toBe(1);
  });
});
