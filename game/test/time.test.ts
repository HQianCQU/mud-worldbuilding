import { beforeEach, describe, expect, it } from "vitest";
import { addDeadline, advanceDays, formatDay, getDay, isClosed, onDay, resetTime, setDay } from "../src/time";

describe("世界时钟", () => {
  beforeEach(() => {
    resetTime(0);
  });

  it("开局显示第一日，过一日显示第二日", () => {
    expect(formatDay()).toBe("第 1 日");
    advanceDays(1);
    expect(getDay()).toBe(1);
    expect(formatDay()).toBe("第 2 日");
  });

  it("第九日交付有效，第十日清晨先封账", () => {
    addDeadline({ id: "grain", dueDay: 9, label: "粮簿封存" });
    advanceDays(8); // 第九日
    expect(formatDay()).toBe("第 9 日");
    expect(isClosed("grain")).toBe(false);
    // 第九日交付有效
    expect(isClosed("grain")).toBe(false);
    advanceDays(1); // 进入第十日，先封账
    expect(formatDay()).toBe("第 10 日");
    expect(isClosed("grain")).toBe(true);
  });

  it("逐日推进与整段等待结果相同", () => {
    const run = (step: (n: number) => void) => {
      resetTime(0);
      const log: string[] = [];
      addDeadline({ id: "b", dueDay: 5, onClose: () => log.push("b") });
      addDeadline({ id: "a", dueDay: 2, onClose: () => log.push("a") });
      onDay(d => log.push(`d${d}`));
      step(6);
      return { day: getDay(), closed: [isClosed("a"), isClosed("b")], log };
    };
    const daily = run(n => {
      for (let i = 0; i < n; i++) {
        advanceDays(1);
      }
    });
    const jump = run(n => advanceDays(n));
    expect(jump).toEqual(daily);
  });

  it("读档落到某天会补齐已到期的截止", () => {
    addDeadline({ id: "late", dueDay: 3 });
    setDay(5);
    expect(getDay()).toBe(5);
    expect(isClosed("late")).toBe(true);
  });
});
