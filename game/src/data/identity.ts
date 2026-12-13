/** 六镇卷可发现身份：弥勒香众。数值与提示由 docs/27 定稿。 */

export type IdentitySupplement = {
  id: string;
  label: string;
  clue: string;
  pointCost: number;
  /** 补足该项需要的证物；没有证物时用点数代替。 */
  evidenceItemId: string;
};

export type DiscoverableIdentity = {
  id: string;
  name: string;
  viewName: string;
  desc: string;
  initialDeltas: Record<string, number>;
  startRelations: string[];
  mark: string;
  view: string;
  /** 必须在一局内亲历的显现条件。 */
  witnessed: { id: string; label: string }[];
  /** 可补缺条件：各缺项独立计价。 */
  supplements: IdentitySupplement[];
  /** 免费提示，不扣点。 */
  freeHint: string;
  achievementId: string;
  pointPrice: number;
};

export const XIANGZHONG: DiscoverableIdentity = {
  id: "identity_xiangzhong",
  name: "弥勒香众",
  viewName: "下生",
  desc: "你在流民营里见过香会分粮。别人看见饥荒，你看见谁在分、谁在记、谁在等。",
  initialDeltas: { huiyin: 2, shigu: 1 },
  startRelations: ["香会", "河北流民"],
  mark: "下生",
  view: "民情、流言、什么时候会反",
  witnessed: [
    { id: "xiang_fenliang", label: "在降户线亲眼见到香会分粮" },
    { id: "xiang_jiming", label: "帮刘婆记过一次名或送过一次粮" },
    { id: "xiang_ending", label: "卷末选择随香会或流民去向" },
  ],
  supplements: [
    {
      id: "xiang_roster",
      label: "取得香会名册副本",
      clue: "流民营里那个记名的妇人，夜里会把名册藏在粮袋底下。",
      pointCost: 2,
      evidenceItemId: "xiang_roster",
    },
    {
      id: "liupo_token",
      label: "取得刘婆的布施木牌",
      clue: "刘婆分粮时手里攥着半块木牌；护送过降户的人，她愿意给。",
      pointCost: 5,
      evidenceItemId: "liupo_token",
    },
  ],
  freeHint: "去河北流民营找刘婆。她分粮时身边有个记名的妇人，名册在粮袋底下。",
  achievementId: "ach_identity_xiangzhong",
  pointPrice: 7,
};

/** 六镇卷首件传家物：守烽结局解锁。 */
export const FIRST_HEIRLOOM = {
  id: "heirloom_chile",
  name: "敕勒歌抄本",
  unlockEnding: "end_shoufeng",
  effect: "一次守城或士气判定加成，不叠加数值。",
  recognizedBy: ["六镇旧部", "斛律金"],
  implemented: false,
};

/** 点数来源：首次达成才发，读档不重复。 */
export const POINT_SOURCES = [
  { id: "any_ending", label: "首次达成任一结局", points: 3 },
  { id: "ach_wolf_win", label: "首次独杀饿狼", points: 2 },
  { id: "ach_echo_iron", label: "首次见过铁柱", points: 1 },
  { id: "ach_echo_old", label: "首次听见数到七", points: 1 },
];
