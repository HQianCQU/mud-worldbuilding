export type Term = {
  title: string;
  body: string;
  tag?: string;
};

export const GLOSSARY: Record<string, Term> = {
  六镇: {
    tag: "北朝",
    title: "六镇",
    body:
      "北魏为防柔然，在北方边境设的六个军镇：沃野、怀朔、武川、抚冥、柔玄、怀荒。镇民世代为兵，迁都洛阳后地位日渐低落。",
  },
  怀朔镇: {
    tag: "北朝",
    title: "怀朔镇",
    body: "六镇之一。故址约在今内蒙古固阳一带。",
  },
  沃野: {
    tag: "北朝",
    title: "沃野镇",
    body: "六镇最西的一镇。约在今内蒙古河套一带，西来的军情由此传递。",
  },
  烽燧: {
    tag: "军制",
    title: "烽燧",
    body: "边塞报警的土台。白天举烟，夜里举火。守烽燧的多是军户，一守几十年。",
  },
  军户: {
    tag: "军制",
    title: "军户",
    body: "世代当兵的人家，户籍单列，不能随便改行。六镇镇民多是军户。",
  },
  队主: {
    tag: "军制",
    title: "队主",
    body: "一队之长的军职，管几十个人。这里的队主听命于镇将，负责调度守烽军士。",
  },
  正光: {
    tag: "年号",
    title: "正光",
    body: "北魏孝明帝年号，520–525 年。正光四年，就是 523 年。",
  },
  铁梁: {
    tag: "暗线",
    title: "铁梁",
    body: "怀朔烽燧底下的旧物。守军世代说“梁断了，雪就不化，草就不长，人就得反”，但没人说得出梁到底是什么。",
  },
  北门第二柱: {
    tag: "暗线",
    title: "北门第二柱",
    body: "铁柱上的铭文。按后来抄本的说法，天下有三处“门”，这里是北边那一处的第二根柱子。",
  },
  绝地天通: {
    tag: "上古",
    title: "绝地天通",
    body: "颛顼命重司天、黎司地，使人神不相扰的传说。后世多以为是神话，但有人一直在守。",
  },
  阿六敦: {
    tag: "人物",
    title: "阿六敦",
    body: "烽燧上的少年，比主角大一点。今夜他与你一道守烽。",
  },
};

export type Segment = {
  id: string;
  term: string;
  gate: string;
  body: string;
  source: string;
  category: string;
  event?: string;
};
export const segments: Segment[] = Object.entries(GLOSSARY).map(([term, t]) => {
  const category = t.tag === "暗线"
    ? "仙迹"
    : t.tag === "军制"
    ? "制度"
    : term === "怀朔镇" || term === "沃野"
    ? "地理"
    : term === "阿六敦"
    ? "人物"
    : "历史";
  const source = category === "仙迹" || category === "人物"
    ? "虚构 · 怀朔雪夜"
    : term === "绝地天通"
    ? "异说 ·《国语·楚语下》"
    : category === "地理"
    ? "正史地望 ·《魏书·地形志》及今地约考"
    : category === "制度"
    ? "制度简述 · 参《魏书·官氏志》"
    : "正史 ·《魏书·肃宗纪》";
  return { id: "base-" + term, term, gate: "遇见", body: t.body, source, category };
});
segments.push(
  {
    id: "woye-revolt",
    term: "沃野",
    gate: "revolt",
    category: "历史",
    body: "破六韩拔陵起兵于沃野。镇兵之乱渐及北边诸镇。",
    source: "正史 ·《魏书·肃宗纪》",
  },
  {
    id: "white-feather",
    term: "阿六敦",
    gate: "whiteFeather",
    category: "人物",
    body: "他是怀朔武会白翎会首。旧日同袍仍肯随他走马塞上。",
    source: "虚构 · 白翎会",
  },
);
