import { expect, it, vi } from "vitest";
import { game } from "../src/state.svelte";
import { bindView, compileStory, getPending, jumpTo } from "../src/story";

it("亲兵战使用亲兵，不沿用饿狼", () => {
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: vi.fn() });
  compileStory();
  const startCombat = vi.fn();
  bindView({
    paragraph: vi.fn(),
    scene: vi.fn(),
    combatHud: vi.fn(),
    startCombat,
    openTrade: vi.fn(),
    chapterQuestion: vi.fn(),
    checkpoint: vi.fn(),
    idle: vi.fn(),
  });
  jumpTo("ch1_guard");
  expect(getPending()?.enemy).toBe("guard");
  expect(startCombat).toHaveBeenCalledWith(expect.any(String), "guard", "ch1_grain_win", undefined);
  expect(game.story).toBeTruthy();
});
