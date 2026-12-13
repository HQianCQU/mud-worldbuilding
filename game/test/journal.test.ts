import { beforeEach, expect, it } from "vitest";
import { cavePreview, preview } from "../src/choices-filter";
import { agreement, dispatches, uses } from "../src/data/dispatches";
import { segments } from "../src/data/glossary";
import { archive, defaults, encounter, profileKey, readProfile, revealed } from "../src/guidance";
import {
  acceptPromise,
  flushNotice,
  newJournal,
  overdue,
  recordObservation,
  resolveUse,
  selectJournal,
  settle,
  toggle,
} from "../src/journal";
import { memoryKV } from "../src/save-store";
import { advanceDays, resetTime } from "../src/time";

const get = (id: string) => dispatches.find(x => x.occurrenceId === id)!;
beforeEach(() => resetTime(5));
it("获知重放、异说、再闻、双日期和合并提示", () => {
  const j = newJournal();
  for (const key of ["crowd", "missing", "arrived", "fall"]) { recordObservation(j, get(key)); }
  expect(recordObservation(j, get("missing"))).toBe(false);
  expect(selectJournal(j)[0].last.major).toBe(true);
  const loaded = JSON.parse(JSON.stringify(j));
  expect(flushNotice(loaded)).toBe(true);
  expect(flushNotice(loaded)).toBe(false);
  advanceDays(1);
  recordObservation(j, { ...get("missing"), occurrenceId: "again" });
  recordObservation(j, { ...get("receipt"), happened: 3 });
  const r = selectJournal(j)[0];
  expect(r.first).toBe(5);
  expect(r.events).toHaveLength(4);
  expect(r.last).toMatchObject({ learned: 6, happened: 3, links: get("receipt").links });
  expect(r.events[0].happened).toBeUndefined();
});
it.each([3, 4])("第六日查簿 %i 日，取关与隐藏不解约", days => {
  const j = newJournal();
  recordObservation(j, get("request"));
  expect(j.matters).toHaveLength(0);
  expect(acceptPromise(j, agreement)).toBe(true);
  expect(acceptPromise(j, agreement)).toBe(false);
  toggle(j.followed, agreement.topic);
  expect(selectJournal(j, "未竟")).toHaveLength(0);
  toggle(j.hidden, agreement.topic);
  expect(selectJournal(j)).toHaveLength(0);
  expect(settle(j, agreement.topic, "放弃", "request")).toBe(false);
  advanceDays(days);
  expect(overdue(j.matters[0])).toBe(days === 4);
  expect(overdue({ ...agreement, criterion: "启程", departed: 5 })).toBe(false);
  expect(j.matters[0].outcome).toBeUndefined();
  recordObservation(j, get("book"));
  const bag = [{ id: "ledger", count: 1 }];
  expect(resolveUse(j, bag, uses[0], "脚夫", "a")).toBe(false);
  expect(resolveUse(j, bag, uses[0], "驿吏", "a")).toBe(days === 3);
  expect(resolveUse(j, bag, uses[0], "驿吏", "a")).toBe(days === 3);
  expect(resolveUse(j, bag, uses[0], "驿吏", "b")).toBe(false);
  expect(resolveUse(j, bag, uses[1], "脚夫", "b")).toBe(true);
  expect(bag).toHaveLength(days === 3 ? 0 : 1);
  const basis = days === 3 ? "handed" : "late";
  recordObservation(j, get(basis));
  expect(settle(j, agreement.topic, days === 3 ? "办妥" : "失约", basis)).toBe(true);
  toggle(j.hidden, agreement.topic);
  expect(selectJournal(j, "已结")).toHaveLength(1);
});
it("旧偏好缺省、跨局只读和教学重置", () => {
  const storage = memoryKV(), p = readProfile(storage), j = newJournal("junhu");
  expect(p.prefs).toEqual(defaults());
  p.prefs = defaults(true);
  p.prefs.notify = true;
  encounter(j, "阿六敦");
  expect(j.segments).toEqual(["base-阿六敦"]);
  expect(p.read).toEqual([]);
  p.read.push(j.segments[0]);
  j.notes["查簿"] = "whiteFeather";
  p.seenHints.push("book");
  recordObservation(j, get("alarm"));
  archive(p, j, "run", "河北");
  archive(p, j, "run", "河北");
  p.seenHints = [];
  storage.setItem(profileKey, JSON.stringify(p));
  expect(readProfile(storage)).toEqual(p);
  expect(p.archives).toHaveLength(1);
  expect(newJournal().events).toHaveLength(0);
  expect(newJournal().notes).toEqual({});
  expect(revealed(j, segments.find(s => s.id === "white-feather")!)).toBe(false);
  const death = { ...segments[0], event: "death" };
  expect(revealed(j, death)).toBe(false);
  recordObservation(j, { ...get("alarm"), occurrenceId: "death", happened: 4 });
  expect(revealed(j, death)).toBe(true);
});
it("未知洞天和不足的盘缠不泄密", () => {
  const j = newJournal();
  expect(cavePreview(j, 7)).not.toContain("7");
  j.knowledge.push("caveTime");
  expect(cavePreview(j, 7)).toContain("7 日");
  expect(preview({ id: "city_bribe", index: 1, text: "塞钱", ways: "" }, j, 2, () => false).reason).toBeTruthy();
});

import { type Qualifications, quote, redeem } from "../src/guidance";
it("未显现不可补缺，报价失效须重算，解锁不补发证据", () => {
  const items = [{ id: "a", hint: "甲", cost: 2, met: false }, { id: "b", hint: "乙", cost: 5, met: false }];
  const q: Qualifications = {
    version: 0,
    balance: 12,
    unlocked: [],
    identities: [{ id: "x", name: "身份", visible: false, requirements: items }],
  };
  expect(quote(q, "x")).toBeNull();
  q.identities[0].visible = true;
  const old = quote(q, "x");
  expect(old?.cost).toBe(7);
  items[1].met = true;
  expect(redeem(q, old)).toBeNull();
  const offer = quote(q, "x");
  const paid = redeem(q, offer)!;
  expect(paid.balance).toBe(10);
  expect(redeem(paid, offer)).toBeNull();
  expect(items[0].met).toBe(false);
  items[0].met = true;
  expect(redeem(q, quote(q, "x"))?.balance).toBe(12);
});
