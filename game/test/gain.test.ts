import { expect, it, vi } from "vitest";

vi.stubGlobal("localStorage", {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  key: () => null,
  length: 0,
});

const { bindView, choose, compileStory, jumpTo } = await import("../src/story");
const { game } = await import("../src/state.svelte");

it("拿到信物时发出金色获得提示", () => {
  compileStory();
  const gain = vi.fn();
  bindView({
    paragraph: vi.fn(),
    scene: vi.fn(),
    combatHud: vi.fn(),
    startCombat: vi.fn(),
    openTrade: vi.fn(),
    chapterQuestion: vi.fn(),
    checkpoint: vi.fn(),
    idle: vi.fn(),
    gain,
  } as never);

  jumpTo("ch1_grain");
  const i = game.story.currentChoices.findIndex((c: { text: string }) => c.text.includes("核对重名"));
  expect(i).toBeGreaterThanOrEqual(0);
  choose(i);
  expect(gain).toHaveBeenCalledWith("〔获得 军府腰牌〕");
});
