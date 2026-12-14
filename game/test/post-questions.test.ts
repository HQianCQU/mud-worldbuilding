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

it("问完粮价还能回驿站问别的", () => {
  compileStory();
  bindView({
    paragraph: vi.fn(),
    scene: vi.fn(),
    combatHud: vi.fn(),
    startCombat: vi.fn(),
    openTrade: vi.fn(),
    chapterQuestion: vi.fn(),
    checkpoint: vi.fn(),
    idle: vi.fn(),
  } as never);

  jumpTo("ch1_post");
  const i = game.story.currentChoices.findIndex((c: { text: string }) => c.text.includes("问粮价"));
  expect(i).toBeGreaterThanOrEqual(0);
  choose(i);
  const texts = game.story.currentChoices.map((c: { text: string }) => c.text).join(",");
  expect(texts).toContain("问兵事");
  expect(texts).toContain("往柳树底下的岔路口");
});
