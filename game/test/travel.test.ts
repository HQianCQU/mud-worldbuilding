import { beforeEach, describe, expect, it } from "vitest";
import { road } from "../src/data/map";
import { advanceDays, getDay, resetTime } from "../src/time";
import {
  advanceTravel,
  beginTravel,
  blockJourney,
  getCurrentSite,
  getJourney,
  hasArrivedCamp,
  resetTravel,
  restoreJourney,
  resumeJourney,
} from "../src/travel";

describe("可中断旅行", () => {
  beforeEach(() => {
    resetTime(0);
    resetTravel("huaishuo");
  });

  it("南下已走三日后，晋阳追加三日、洛阳九日", () => {
    advanceDays(3);
    resetTravel("post");
    expect(road("post", "jinyang")?.days).toBe(3);
    expect(road("post", "luoyang")?.days).toBe(9);
    beginTravel("jinyang");
    advanceTravel(3);
    expect(getDay()).toBe(6);
  });

  it("受阻存读后余程一致", () => {
    resetTravel("post");
    beginTravel("jinyang");
    advanceTravel(2);
    blockJourney("前方关卡");
    const snapshot = JSON.parse(JSON.stringify(getJourney()));
    expect(snapshot.progressDays).toBe(2);

    // 读档恢复：余程一日，不重复扣日
    resetTime(2);
    resetTravel("post");
    restoreJourney(snapshot, "post", false);
    expect(getJourney()?.phase).toBe("blocked");
    resumeJourney();
    advanceTravel(1);
    expect(getJourney()?.phase).toBe("arrived");
    expect(getDay()).toBe(3);
    expect(getCurrentSite()).toBe("jinyang");
  });

  it("到邺不算抵营", () => {
    resetTravel("jinyang");
    beginTravel("ye");
    advanceTravel(4);
    expect(getCurrentSite()).toBe("ye");
    expect(hasArrivedCamp()).toBe(false);
    beginTravel("camp");
    advanceTravel(1);
    expect(getCurrentSite()).toBe("camp");
    expect(hasArrivedCamp()).toBe(true);
  });
});
