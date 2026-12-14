import { expect, it, vi } from "vitest";

vi.stubGlobal("localStorage", {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  key: () => null,
  length: 0,
});

const { bindView, compileStory, jumpTo } = await import("../src/story");
const { bar, pickChoice, showChoices } = await import("../src/ui/choices/state.svelte");
const { setInkVar } = await import("../src/state.svelte");

async function pick(text: string): Promise<void> {
  const c = bar.choices.find(x => x.text.includes(text));
  expect(c, text).toBeTruthy();
  pickChoice(c!.id, c!.text);
  // 点选后有 160ms 的选中反馈，等剧情推进完再断言。
  await new Promise(resolve => setTimeout(resolve, 240));
}

it("长街走去墙根再回来，枢纽选项仍在", async () => {
  compileStory();
  bindView({
    paragraph: vi.fn(),
    scene: vi.fn(),
    combatHud: vi.fn(),
    startCombat: vi.fn(),
    openTrade: vi.fn(),
    chapterQuestion: vi.fn(),
    checkpoint: vi.fn(),
    idle: () => showChoices(),
  } as never);
  jumpTo("ch1_town");
  await pick("往北门墙根");
  await pick("回长街");
  expect(bar.locked).toBe(false);
  const texts = bar.choices.map(c => c.text).join(",");
  expect(texts).toContain("去军府排队领粮");
  expect(texts).toContain("去茶棚坐坐");
  expect(texts).not.toContain("出城");
});

it("领过粮后长街有回住处的推进出口", () => {
  compileStory();
  bindView({
    paragraph: vi.fn(),
    scene: vi.fn(),
    combatHud: vi.fn(),
    startCombat: vi.fn(),
    openTrade: vi.fn(),
    chapterQuestion: vi.fn(),
    checkpoint: vi.fn(),
    idle: () => showChoices(),
  } as never);
  setInkVar("grain_done", true);
  jumpTo("ch1_town");
  expect(bar.choices.map(c => c.text).join(",")).toContain("回住处");
});
