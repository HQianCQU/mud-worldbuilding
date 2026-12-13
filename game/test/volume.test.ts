import { beforeEach, expect, it, vi } from "vitest";
import { game, inkVar, resetRun, setInkVar } from "../src/state.svelte";
import { bindView, choose, compileStory, getPending, jumpTo, resolvePending, restorePending } from "../src/story";
import { getDay, setDay } from "../src/time";
import { getCurrentSite, getJourney, resetTravel } from "../src/travel";
import { dates } from "../src/volume";

const lines: string[] = [];
beforeEach(() => {
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: vi.fn() });
  resetRun();
  resetTravel();
  compileStory();
  lines.length = 0;
  bindView({
    paragraph: t => lines.push(t),
    scene: vi.fn(),
    combatHud: vi.fn(),
    startCombat: vi.fn(),
    openTrade: vi.fn(),
    chapterQuestion: (id: string, _chapter: string, resume: string) => {
      resolvePending(id);
      jumpTo(resume);
    },
    checkpoint: vi.fn(),
    idle: vi.fn(),
  });
});
function act(...steps: string[]) {
  for (const text of steps) {
    const i = game.story.currentChoices.findIndex((c: { text: string }) => c.text.includes(text));
    expect(i, text).toBeGreaterThanOrEqual(0);
    choose(i);
  }
}
function post() {
  resetTravel("post");
  setInkVar("place", "南下驿站");
  jumpTo("ch1_choice");
}
it.each([["第四日", 608, "到营", "timely"], ["第五日", 609, "迟到", "belated"]] as const)(
  "晋阳%s动笔，先封账再交车",
  (day, eta, result, news) => {
    post();
    act("去晋阳", "直接上路", day, "留在军府");
    expect(inkVar("eta")).toBe(eta);
    expect(inkVar("cargo")).toBe(result);
    expect(game.journal.events.map(e => e.occurrenceId)).toEqual(["lost_cart"]);
    act("查阅回执");
    expect(game.journal.events.map(e => e.occurrenceId)).toEqual(["lost_cart", news]);
    expect(getCurrentSite()).toBe("jinyang");
    expect(inkVar("escorted")).toBe(false);
  },
);
it("洛阳文书解扣后仍走余程", () => {
  post();
  act("去洛阳", "直接上路", "查赈簿", "查阅回执", "收好旗样", "出示回执");
  expect(inkVar("eta")).toBe(608);
  expect(inkVar("response")).toBe("驳报");
});
it("封路后只续走余程，截粮不再入营", () => {
  post();
  act("去河北", "随慢车");
  expect(getJourney()).toMatchObject({ phase: "blocked", progressDays: 2, totalDays: 4 });
  act("沿原路续程", "截粮", "离开", "收好旗样");
  expect(inkVar("cargo")).toBe("截走");
  expect(inkVar("escorted")).toBe(false);
  expect(game.story.currentChoices.some((c: { text: string }) => c.text.includes("借车"))).toBe(false);
});
it("阴山第二夜恢复，已发粮车不停，出口不补驿站", () => {
  setDay(95);
  setInkVar("cargo", "在途");
  setInkVar("eta", 608);
  jumpTo("threshold");
  act("确认越过", "移开灶石");
  const state = game.story.state.ToJson();
  const day = getDay();
  compileStory();
  game.story.state.LoadJson(state);
  setDay(day);
  act("循刻痕", "收好玉环");
  expect(getDay()).toBe(95 + 3 * 365);
  expect(inkVar("cargo")).toBe("到营");
  expect(inkVar("place")).toBe("阴山南麓");
  expect(game.inventory.filter(i => i.id === "t_jade")).toEqual([{ id: "t_jade", count: 1 }]);
  expect(game.settledEvents.filter(s => s === "relief")).toHaveLength(1);
  expect(inkVar("destination")).toBe("");
  expect(inkVar("oral")).toBe(false);
});
it("越过卷末直接结算", () => {
  setDay(dates.defeat);
  jumpTo("outside");
  expect(game.ended).toBe(true);
  expect(inkVar("route")).toBe("流民");
});
it("重载交互拒绝旧回调与双击", () => {
  jumpTo("wolf");
  const first = getPending()!;
  restorePending(first);
  const second = getPending()!;
  expect(resolvePending(first.id)).toBeNull();
  expect(resolvePending(second.id)).toBeTruthy();
  expect(resolvePending(second.id)).toBeNull();
});
it("杜洛周早亡，按营中推举与结盟承接，不继私债", () => {
  setInkVar("du_dead", true);
  setInkVar("deputy_dead", true);
  setInkVar("private_debt", true);
  jumpTo("uprising");
  expect(inkVar("banner")).toBe("合营");
  expect(inkVar("private_debt")).toBe(false);
  act("收好旗样", "指路", "听往来");
  expect(lines.join("")).toContain("诸营推举的议事人");
  expect(lines.join("")).not.toContain("杜洛周");
});
it("交接不改旗样的旧署名，发令不复用旧人", () => {
  jumpTo("uprising");
  setInkVar("du_dead", true);
  act("收好旗样", "指路", "听往来");
  expect(inkVar("leader")).toBe("杜洛周");
  expect(inkVar("standard")).toBe("归镇");
  expect(game.settledEvents.filter(s => s === "revolt")).toHaveLength(1);
});
it("无组织则延后，结盟后重检", () => {
  setInkVar("du_dead", true);
  setInkVar("allied", false);
  setInkVar("reserve", false);
  jumpTo("uprising");
  expect(game.settledEvents).not.toContain("revolt");
  setInkVar("allied", true);
  act("再议");
  expect(inkVar("banner")).toBe("合营");
});
it("邺城停步不算抵营，续行后才有末段护送", () => {
  post();
  act("去晋阳", "直接上路", "去邺");
  expect(getCurrentSite()).toBe("ye");
  expect(getDay()).toBe(604);
  expect(inkVar("witnessed")).toBe(false);
  act("随向导", "护送粮车", "替香会", "收好旗样", "兑粮券");
  expect(getCurrentSite()).toBe("camp");
  expect(inkVar("redeemed")).toBe(true);
  expect(game.story.currentChoices.some((c: { text: string }) => c.text.includes("兑粮券"))).toBe(false);
});
