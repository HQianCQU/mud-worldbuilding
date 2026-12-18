export type ItemType = "消耗" | "文书" | "信物" | "兵刃" | "护具" | "饰物" | "随身奇物";

export type ItemEffect = {
  hp?: number;
  st?: number;
  qi?: number;
};

export type ItemDef = {
  id: string;
  name: string;
  type: ItemType;
  desc: string;
  price: number;
  sell: number;
  effect?: ItemEffect;
  slot?: "weapon" | "armor" | "trinket" | "charm";
  weapon?: "dao" | "gong" | "jian" | "shuo" | "gun" | "quan";
  armorName?: string;
  armorValue?: number;
};

export const ITEMS: Record<string, ItemDef> = {
  ledger: { id: "ledger", name: "粮车账簿", type: "文书", desc: "三车粟的入仓凭据。", price: 0, sell: 0 },
  food: {
    id: "food",
    name: "干粮",
    type: "消耗",
    desc: "一块硬得能砸死人的饼。吃了回一点体力。",
    price: 10,
    sell: 4,
    effect: { st: 3, hp: 2 },
  },
  medicine: {
    id: "medicine",
    name: "伤药",
    type: "消耗",
    desc: "味道十分强烈。伤得严重的时候，它比什么都实在。",
    price: 40,
    sell: 18,
    effect: { hp: 15 },
  },
  wine: {
    id: "wine",
    name: "浊酒",
    type: "消耗",
    desc: "便宜的酒。暖身子，也壮胆。",
    price: 25,
    sell: 10,
    effect: { qi: 3, hp: 3 },
  },
  fire: {
    id: "fire",
    name: "火折",
    type: "消耗",
    desc: "一吹就亮。雪夜里，有火和没火是两种命。",
    price: 5,
    sell: 2,
  },
  cloth: {
    id: "cloth",
    name: "布",
    type: "消耗",
    desc: "一匹粗布。乱世里，布比钱好使。",
    price: 60,
    sell: 30,
  },
  rubbing: {
    id: "rubbing",
    name: "铁柱拓片",
    type: "文书",
    desc: "从墙根石板上拓下来的字。北门第二柱，天地相绝，勿启。",
    price: 0,
    sell: 0,
  },
  book: {
    id: "book",
    name: "旧书",
    type: "文书",
    desc: "来路不明的一卷书。有些字不认识。",
    price: 30,
    sell: 15,
  },
  w_dao: {
    id: "w_dao",
    name: "短刀",
    type: "兵刃",
    desc: "军中常见的短刀。稳，什么距离都能用。",
    price: 120,
    sell: 50,
    slot: "weapon",
    weapon: "dao",
  },
  w_gong: {
    id: "w_gong",
    name: "猎弓",
    type: "兵刃",
    desc: "边民用的猎弓。远，但近身就难办。",
    price: 150,
    sell: 60,
    slot: "weapon",
    weapon: "gong",
  },
  w_jian: {
    id: "w_jian",
    name: "铁剑",
    type: "兵刃",
    desc: "士人佩的剑。快，破防好，不经砸。",
    price: 200,
    sell: 80,
    slot: "weapon",
    weapon: "jian",
  },
  xiang_roster: {
    id: "xiang_roster",
    name: "香会名册",
    type: "文书",
    desc: "一卷手抄名册，记着谁领过粮、谁欠着香会一个人情。",
    price: 0,
    sell: 0,
  },
  junfu_pass: {
    id: "junfu_pass",
    name: "军府腰牌",
    type: "信物",
    desc: "军需官借你的腰牌。北门守军认牌不认人。",
    price: 0,
    sell: 0,
  },
  liupo_token: {
    id: "liupo_token",
    name: "刘婆的布施木牌",
    type: "信物",
    desc: "半块旧木牌，边上磨得发亮。香会的人认牌不认人。",
    price: 0,
    sell: 0,
  },
  t_jade: {
    id: "t_jade",
    name: "半枚玉环",
    type: "饰物",
    desc: "断口十分陈旧。另一半在谁手里，你并不知道。",
    price: 0,
    sell: 0,
    slot: "trinket",
  },
  c_whistle: {
    id: "c_whistle",
    name: "骨哨",
    type: "随身奇物",
    desc: "不知是什么骨头磨的。吹不响，但握在手里心里静。",
    price: 0,
    sell: 0,
    slot: "charm",
  },
  a_bu: {
    id: "a_bu",
    name: "布衣",
    type: "护具",
    desc: "一层布。挡不了刀，但比没有强。",
    price: 30,
    sell: 10,
    slot: "armor",
    armorName: "布衣",
    armorValue: 0,
  },
  a_qing: {
    id: "a_qing",
    name: "轻甲",
    type: "护具",
    desc: "军中的皮甲。沉一点，但能挡几下。",
    price: 200,
    sell: 80,
    slot: "armor",
    armorName: "轻甲",
    armorValue: 2,
  },
};

export type StartKit = {
  items: { id: string; count: number }[];
  qian: number;
  bo: number;
  renqing: number;
};

export const START_KITS: Record<string, StartKit> = {
  junhu: {
    items: [
      { id: "w_dao", count: 1 },
      { id: "a_qing", count: 1 },
      { id: "food", count: 2 },
      { id: "fire", count: 1 },
      { id: "medicine", count: 1 },
    ],
    qian: 20,
    bo: 0,
    renqing: 0,
  },
  bianmin: {
    items: [
      { id: "w_gong", count: 1 },
      { id: "a_bu", count: 1 },
      { id: "food", count: 2 },
      { id: "medicine", count: 1 },
    ],
    qian: 10,
    bo: 0,
    renqing: 0,
  },
  taixuesheng: {
    items: [
      { id: "w_jian", count: 1 },
      { id: "a_bu", count: 1 },
      { id: "book", count: 1 },
      { id: "food", count: 1 },
    ],
    qian: 30,
    bo: 0,
    renqing: 0,
  },
};

export type TradeGood = { id: string; price: number };

export const TRADE_GOODS: TradeGood[] = [
  { id: "food", price: 10 },
  { id: "medicine", price: 40 },
  { id: "wine", price: 25 },
  { id: "fire", price: 5 },
  { id: "cloth", price: 60 },
];
