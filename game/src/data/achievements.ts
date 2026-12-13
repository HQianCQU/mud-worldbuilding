export type EndingDef = {
  id: string;
  name: string;
  desc: string;
  rewards: string[];
  implemented: boolean;
};

export const ENDINGS: EndingDef[] = [
  {
    id: "end_shoufeng",
    name: "守烽",
    desc: "你留在了怀朔的烽燧上。",
    rewards: ["解锁问题：有人要离开烽燧，问你要不要一起走", "传家物线索：敕勒歌抄本"],
    implemented: true,
  },
  {
    id: "end_liumin",
    name: "流民",
    desc: "你追着那三个人，进了流民的队伍。",
    rewards: ["解锁问题：流民要你带头去抢一座坞堡", "传家物线索：温子升文稿"],
    implemented: true,
  },
  {
    id: "end_nanxia",
    name: "南行",
    desc: "你带着阿六敦南下，去了洛阳。",
    rewards: ["解锁问题：路上捡到一封没写完的信", "传家物线索：洛阳伽蓝记残页"],
    implemented: true,
  },
  {
    id: "end_shoumen",
    name: "守门人",
    desc: "你留了下来，守着一条不会有人再走的路。",
    rewards: ["传家物：断环", "解锁终局线索：三处门的方位"],
    implemented: false,
  },
  {
    id: "end_kaimen",
    name: "开门者",
    desc: "你把门重新打开了。",
    rewards: ["传家物：半枚玉环", "解锁隐藏结局分支"],
    implemented: false,
  },
  {
    id: "end_fengmen",
    name: "封门者",
    desc: "你加了一道新锁，再守三百年。",
    rewards: ["传家物：封门符", "解锁隐藏结局分支"],
    implemented: false,
  },
];

export type AchievementDef = {
  id: string;
  name: string;
  desc: string;
};

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "ach_echo_iron", name: "见过铁柱", desc: "在墙根下读到「北门第二柱，天地相绝，勿启」。" },
  { id: "ach_echo_old", name: "数到七", desc: "听见墙里的声音数到七，停了。" },
  { id: "ach_wolf_win", name: "独杀饿狼", desc: "在雪地里独自放倒一只饿狼。" },
  { id: "ach_learn_skill", name: "学得一式", desc: "在战斗中或战后学会一个技能。" },
  { id: "ach_unlock_q", name: "周目记忆", desc: "第一次让一个结局变成下一局的问题。" },
  { id: "ach_identity_xiangzhong", name: "下生", desc: "第一次显现「弥勒香众」这个身份。" },
];
