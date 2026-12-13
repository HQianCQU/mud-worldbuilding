import { expect, it, vi } from "vitest";

vi.stubGlobal("localStorage", {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  key: () => null,
  length: 0,
});

const { startSetup } = await import("../src/ui/opening/setup");
const { game } = await import("../src/state.svelte");

it("连续开新局抽到的三道题不同", () => {
  startSetup();
  const first = [...game.questionIds];
  startSetup();
  const second = [...game.questionIds];
  expect(first).toHaveLength(3);
  expect(second).toHaveLength(3);
  expect(first).not.toEqual(second);
});
