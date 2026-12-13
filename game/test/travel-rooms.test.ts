import { beforeEach, describe, expect, it } from "vitest";
import { resetTime } from "../src/time";
import { getCurrentRoom, getCurrentSite, moveRoom, resetTravel } from "../src/travel";

describe("城内房间移动", () => {
  beforeEach(() => {
    resetTime(0);
    resetTravel("huaishuo");
  });

  it("进城默认在城门，走到长街再军府，零日", () => {
    expect(getCurrentSite()).toBe("huaishuo");
    expect(getCurrentRoom()).toBe("gate");
    expect(moveRoom("to_street").ok).toBe(true);
    expect(getCurrentRoom()).toBe("street");
    expect(moveRoom("to_junfu").ok).toBe(true);
    expect(getCurrentRoom()).toBe("junfu");
    expect(resetTime(0), undefined).toBeUndefined();
  });

  it("秘密出口按条件开放", () => {
    moveRoom("to_street");
    expect(moveRoom("to_gate").ok).toBe(true);
    expect(moveRoom("to_wall").ok).toBe(false);
    expect(moveRoom("to_wall", { found_wall: true }).ok).toBe(true);
    expect(getCurrentRoom()).toBe("wall");
  });

  it("没有的路拒绝，位置不变", () => {
    const before = getCurrentRoom();
    expect(moveRoom("nope").ok).toBe(false);
    expect(getCurrentRoom()).toBe(before);
  });
});
