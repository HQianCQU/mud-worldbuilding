import { afterEach, describe, expect, it } from "vitest";
import { now, setClock } from "../src/clock";

describe("可注入时钟", () => {
  afterEach(() => {
    setClock(() => Date.now());
  });

  it("固定时钟返回固定时间", () => {
    setClock(() => 123456789);
    expect(now()).toBe(123456789);
  });
});
