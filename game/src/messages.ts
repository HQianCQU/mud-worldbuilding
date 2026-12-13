import { type Journal, recordObservationAt } from "./journal";

/** 世界事实与消息分开：事实只有一个真相，消息有来源、地点和最早可获知日。 */
export type Fact = { id: string; topic: string; truth: string };

export type MessageDef = {
  id: string;
  factId: string;
  topic: string;
  claim: string;
  source: "亲见" | "传闻" | "文书" | "记忆";
  person: string;
  place: string;
  /** 最早能在这儿听到的日；没到日不能学。 */
  availableDay?: number;
  /** 更正哪一条旧消息；旧消息保留，不删除。 */
  corrects?: string;
  happened?: number;
  major?: boolean;
};

/** 这个地点、这一天，能不能收到这条消息。 */
export function canLearn(msg: MessageDef, day: number, place: string): boolean {
  if (msg.availableDay !== undefined && day < msg.availableDay) {
    return false;
  }
  return msg.place === place;
}

/**
 * 收下一条消息：旧闻与更正是两条记录，旧闻不删除。
 * 异地或未到日返回 false，年表不会多一行。
 */
export function deliverMessage(j: Journal, msg: MessageDef, day: number, place: string): boolean {
  if (!canLearn(msg, day, place)) {
    return false;
  }
  const ok = recordObservationAt(
    j,
    {
      occurrenceId: msg.id,
      topic: msg.topic,
      claim: msg.claim,
      source: msg.source,
      person: msg.person,
      place: msg.place,
      happened: msg.happened,
      major: msg.major,
    },
    day,
    place,
  );
  if (!ok) {
    return false;
  }
  if (msg.corrects) {
    const old = j.events.find(e => e.occurrenceId === msg.corrects);
    if (old) {
      old.links = [...(old.links ?? []), { kind: "更正", target: msg.id }];
    }
  }
  return true;
}

/** 某条消息是否已经收过。 */
export function hasMessage(j: Journal, id: string): boolean {
  return j.events.some(e => e.occurrenceId === id);
}
