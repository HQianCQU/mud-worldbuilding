import type { Matter, Observation, Use } from "../journal";

type Dispatch = Omit<Observation, "learned"> & { usable?: boolean };
const post = { place: "驿站", topic: "粮车去向" };
const ledger = { place: "驿站", topic: "查簿", person: "驿吏" };
export const dispatches: Dispatch[] = [
  { occurrenceId: "lost_cart", topic: "秋赈", place: "官道", source: "传闻", person: "商旅", claim: "车丢了。" },
  {
    occurrenceId: "timely",
    topic: "秋赈",
    place: "官署",
    source: "文书",
    person: "仓吏",
    claim: "封账前入仓。",
    links: [{ kind: "更正", target: "lost_cart" }],
  },
  {
    occurrenceId: "belated",
    topic: "秋赈",
    place: "官署",
    source: "文书",
    person: "仓吏",
    claim: "第十日入仓，迟济。",
    links: [{ kind: "更正", target: "lost_cart" }],
  },
  { occurrenceId: "alarm", topic: "沃野告急", place: "怀朔", source: "传闻", person: "邻烽军士", claim: "沃野反了。" },
  {
    occurrenceId: "iron",
    topic: "墙根铁柱",
    place: "怀朔",
    source: "亲见",
    person: "自己",
    claim: "三根铁柱半埋在雪里。",
  },
  {
    occurrenceId: "revolt",
    major: true,
    topic: "六镇起事",
    place: "怀朔",
    source: "传闻",
    person: "镇人",
    claim: "三月，沃野举兵。",
  },
  {
    occurrenceId: "fall",
    major: true,
    topic: "怀朔城破",
    place: "怀朔",
    source: "亲见",
    person: "自己",
    claim: "孝昌元年春，怀朔陷。",
  },
  { ...post, occurrenceId: "crowd", topic: "官道流民", source: "亲见", person: "自己", claim: "官道上流民渐多。" },
  {
    ...post,
    occurrenceId: "missing",
    source: "传闻",
    person: "脚夫",
    claim: "西来的粮车在渡口失了踪。",
    direction: "问问驿里当值的人。",
  },
  {
    ...post,
    occurrenceId: "arrived",
    source: "传闻",
    person: "车夫",
    claim: "车子分明进了仓。",
    links: [{ kind: "冲突", target: "missing" }],
  },
  {
    ...post,
    occurrenceId: "receipt",
    source: "文书",
    person: "仓曹",
    claim: "收讫三车粟，印在纸尾。",
    links: [{ kind: "更正", target: "missing" }, { kind: "佐证", target: "arrived" }],
  },
  { ...ledger, occurrenceId: "request", source: "亲见", claim: "驿吏请人查簿，第十日晨封存。" },
  { ...ledger, occurrenceId: "book", source: "文书", claim: "簿上三车皆有押字。", usable: true },
  { ...ledger, occurrenceId: "handed", source: "亲见", claim: "驿吏接了簿，落了印。" },
  { ...ledger, occurrenceId: "late", source: "文书", claim: "驿吏捎来封条，簿已过期不收。" },
  { ...ledger, occurrenceId: "release", source: "亲见", claim: "驿吏允你辞去差事。" },
  {
    occurrenceId: "yin",
    topic: "阴山传闻",
    place: "怀朔",
    source: "传闻",
    person: "行商",
    claim: "北边第三烽下，有一道门，只在大雪后开。",
  },
];
export const agreement: Matter = { ...ledger, evidence: "request", due: 9, criterion: "交付" };
export const uses: Use[] = [
  { id: "give", clue: "book", recipient: "驿吏", item: "ledger", consume: true, due: agreement.due },
  { id: "tell", clue: "book", recipient: "脚夫" },
];
