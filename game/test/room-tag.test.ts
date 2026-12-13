import { expect, it, vi } from "vitest";

vi.stubGlobal("localStorage", {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  key: () => null,
  length: 0,
});

const { bindView, compileStory, jumpTo } = await import("../src/story");
const { getCurrentRoom, resetTravel } = await import("../src/travel");

function visit(knot: string): void {
  jumpTo(knot);
}

it("剧情 scene 的 # room 标记会更新位置", () => {
  resetTravel("huaishuo");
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

  visit("ch1_city");
  expect(getCurrentRoom()).toBe("gate");
  visit("ch1_town");
  expect(getCurrentRoom()).toBe("street");
  visit("ch1_wall");
  expect(getCurrentRoom()).toBe("wall");
  visit("ch1_grain_intro");
  expect(getCurrentRoom()).toBe("junfu");
});
