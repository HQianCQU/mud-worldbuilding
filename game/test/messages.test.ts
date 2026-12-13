import { describe, expect, it } from "vitest";
import { newJournal, selectJournal } from "../src/journal";
import { canLearn, deliverMessage, type MessageDef } from "../src/messages";

const rumor: MessageDef = {
  id: "missing",
  factId: "grain",
  topic: "粮车去向",
  claim: "西来的粮车在渡口失了踪。",
  source: "传闻",
  person: "脚夫",
  place: "官道",
};

const receipt: MessageDef = {
  id: "receipt",
  factId: "grain",
  topic: "粮车去向",
  claim: "收讫三车粟，印在纸尾。",
  source: "文书",
  person: "仓曹",
  place: "驿站",
  availableDay: 10,
  corrects: "missing",
};

describe("消息传播与更正", () => {
  it("异地收不到回执，传言不被纠正", () => {
    const j = newJournal();
    expect(deliverMessage(j, rumor, 5, "官道")).toBe(true);
    expect(deliverMessage(j, receipt, 11, "洛阳")).toBe(false);
    expect(j.events.map(e => e.occurrenceId)).toEqual(["missing"]);
    expect(j.events[0].links ?? []).toEqual([]);
  });

  it("未到可获知日也收不到", () => {
    expect(canLearn(receipt, 9, "驿站")).toBe(false);
    expect(canLearn(receipt, 10, "驿站")).toBe(true);
  });

  it("取阅后旧闻保留，并挂上更正", () => {
    const j = newJournal();
    deliverMessage(j, rumor, 5, "官道");
    expect(deliverMessage(j, receipt, 10, "驿站")).toBe(true);
    expect(j.events.map(e => e.occurrenceId)).toEqual(["missing", "receipt"]);
    expect(j.events[0].claim).toContain("失了踪");
    expect(j.events[0].links?.[0]).toEqual({ kind: "更正", target: "receipt" });
  });

  it("年表不泄露没学到的消息", () => {
    const j = newJournal();
    const before = selectJournal(j, "纪年");
    expect(before).toEqual([]);
    const major: MessageDef = { ...rumor, id: "revolt", major: true, claim: "六镇起事。" };
    deliverMessage(j, major, 3, "官道");
    expect(selectJournal(j, "纪年").map(r => r.topic)).toEqual(["粮车去向"]);
  });
});
