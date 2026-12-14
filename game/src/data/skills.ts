export type SkillEffect = "heavy" | "multi" | "dodge";

export type Skill = {
  id: string;
  name: string;
  desc: string;
  costQi: number;
  minRange: number;
  maxRange: number;
  effect: SkillEffect;
  power: number;
  hits?: number;
  acc?: number;
};

export const SKILLS: Record<string, Skill> = {
  hengzhan: {
    id: "hengzhan",
    name: "横斩",
    desc: "全力一刀，伤害高",
    costQi: 4,
    minRange: 0,
    maxRange: 1,
    effect: "heavy",
    power: 1.9,
    acc: 3,
  },
  lianzhu: {
    id: "lianzhu",
    name: "连珠",
    desc: "连射两箭",
    costQi: 3,
    minRange: 1,
    maxRange: 2,
    effect: "multi",
    power: 0.75,
    hits: 2,
    acc: 2,
  },
  poshan: {
    id: "poshan",
    name: "破锋",
    desc: "找破绽，破防一击",
    costQi: 4,
    minRange: 0,
    maxRange: 1,
    effect: "heavy",
    power: 1.7,
    acc: 3,
  },
  langbu: {
    id: "langbu",
    name: "狼步",
    desc: "侧身闪避，减伤并拉开一步",
    costQi: 2,
    minRange: 0,
    maxRange: 2,
    effect: "dodge",
    power: 0,
  },
  shiting: {
    id: "shiting",
    name: "听风",
    desc: "听出对方下一手，提前格挡",
    costQi: 2,
    minRange: 0,
    maxRange: 2,
    effect: "dodge",
    power: 0,
  },
};

export const ORIGIN_SKILL: Record<string, string> = {
  junhu: "hengzhan",
  bianmin: "lianzhu",
  taixuesheng: "poshan",
};

/** 师承成长：前置技能与冷却；来源（师承/读书/修习）只影响叙事。 */
export const SKILL_REQUIREMENTS: Record<string, { requires?: string[]; cooldownDays?: number }> = {
  hengzhan: {},
  lianzhu: {},
  poshan: {},
  langbu: { requires: ["hengzhan"], cooldownDays: 3 },
  shiting: { requires: ["langbu"], cooldownDays: 3 },
};
