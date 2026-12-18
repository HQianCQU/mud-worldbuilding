import { random } from "../random";

export type AttrKey = "huiyin" | "caiji" | "danqi" | "shigu" | "xin" | "yi" | "zhinan";

export type Deltas = Partial<Record<AttrKey, number>>;

export const ATTR_LABEL: Record<AttrKey, string> = {
  huiyin: "恻隐",
  caiji: "猜忌",
  danqi: "胆气",
  shigu: "世故",
  xin: "信",
  yi: "疑",
  zhinan: "执念",
};

export const BASE_ATTRS: Record<AttrKey, number> = {
  huiyin: 3,
  caiji: 1,
  danqi: 4,
  shigu: 2,
  xin: 2,
  yi: 2,
  zhinan: 1,
};

export type Origin = {
  id: string;
  name: string;
  desc: string;
  deltas: Deltas;
  weapon: "dao" | "gong" | "jian" | "shuo" | "gun" | "quan";
  armor: string;
  pin: number;
};

export const ORIGINS: Origin[] = [
  {
    id: "junhu",
    name: "怀朔军户孤儿",
    desc: "你从会走路起就在烽燧上跑。刀是旧的，甲是补的。",
    deltas: { danqi: 2, shigu: -1 },
    weapon: "dao",
    armor: "轻甲",
    pin: 3,
  },
  {
    id: "bianmin",
    name: "武川边民少年",
    desc: "你在山里长大。弓比锄头熟，路比人多。",
    deltas: { danqi: 1, huiyin: 1, shigu: -2 },
    weapon: "gong",
    armor: "布衣",
    pin: 2,
  },
  {
    id: "taixuesheng",
    name: "洛阳太学生",
    desc: "你读过书，也见过书里没写的东西。",
    deltas: { yi: 2, shigu: 1, danqi: -1 },
    weapon: "jian",
    armor: "布衣",
    pin: 2,
  },
];

export type QuestionOption = {
  text: string;
  deltas: Deltas;
  feedback: string;
};

export type Question = {
  id: string;
  /** 'global' 为全局开局题；'ch1'、'ch2' 等为对应章节开头题 */
  chapter: string;
  theme: string;
  text: string;
  /** 需要某个结局解锁，填结局 id；不填则默认可见 */
  unlock?: string;
  options: QuestionOption[];
};

const GLOBAL_QUESTIONS: Question[] = [
  {
    id: "q_night_guest",
    chapter: "global",
    theme: "恻隐",
    text: "雪夜，有人敲门求宿。门一开，风就会灌进来。",
    options: [
      { text: "开门收留", deltas: { huiyin: 2, danqi: -1 }, feedback: "你把门打开了。雪灌进来，但人进来了。" },
      { text: "隔着门问清楚", deltas: { yi: 2 }, feedback: "你听出他话里的停顿——他不是一个人来的。" },
      { text: "不开", deltas: { shigu: 2, huiyin: -1 }, feedback: "你听见他在门外站立了许久，才离开。" },
    ],
  },
  {
    id: "q_food",
    chapter: "global",
    theme: "分配",
    text: "只剩一袋粮，四个人吃。",
    options: [
      { text: "平分", deltas: { huiyin: 2, shigu: -1 }, feedback: "四个人都活着，但明天谁都走不快。" },
      { text: "按出力分", deltas: { shigu: 2, huiyin: -1 }, feedback: "没有人开口。分到最少的那个人，把碗放下了。" },
      {
        text: "自己多留一份",
        deltas: { danqi: 1, caiji: 1, huiyin: -1 },
        feedback: "你把多的那份藏在怀里，一路上都觉得有人在看你。",
      },
    ],
  },
  {
    id: "q_liar",
    chapter: "global",
    theme: "识人",
    text: "有个人在说谎。你看出来了。",
    options: [
      { text: "当场揭穿", deltas: { danqi: 2, shigu: -1 }, feedback: "他脸红了，周围的人却开始防着你。" },
      { text: "记下，不说", deltas: { yi: 2, shigu: 1 }, feedback: "你什么都没说。这句话以后会用得上。" },
      { text: "信他", deltas: { xin: 2, yi: -1 }, feedback: "万一他是真的呢。你把这句话在心里放了一夜。" },
    ],
  },
  {
    id: "q_book",
    chapter: "global",
    theme: "古说",
    text: "有人塞给你一卷旧书，说“看了会倒霉”。",
    options: [
      { text: "留着读", deltas: { xin: 2, zhinan: 1 }, feedback: "你读到半夜。有些字不认识，但句子记住了。" },
      { text: "烧了", deltas: { yi: 2, xin: -1 }, feedback: "纸张燃烧得十分迅速。灰烬里有一个字没有烧干净。" },
      { text: "拿去换钱", deltas: { shigu: 2, xin: -1 }, feedback: "书贾给了你一个好价钱，还多问了一句：还有没有。" },
    ],
  },
  {
    id: "q_shortcut",
    chapter: "global",
    theme: "冒险",
    text: "面前有两条路：山路近，官道远。",
    options: [
      { text: "走山路", deltas: { danqi: 2 }, feedback: "山里十分安静。安静得能听见自己的心跳。" },
      { text: "绕官道", deltas: { shigu: 1, yi: 1 }, feedback: "官道上人多，消息也多。你多走了半天，多得了几句话。" },
      { text: "跟着陌生人走", deltas: { xin: 1, danqi: 1 }, feedback: "他脚步十分迅速，没有回头。你跟了上去。" },
    ],
  },
  {
    id: "q_order",
    chapter: "global",
    theme: "服从",
    text: "队主下令：把城下那几个人赶走。",
    options: [
      {
        text: "照办",
        deltas: { shigu: 2, danqi: -1 },
        feedback: "你照做了，动作十分轻巧。没有人夸奖你，也没有人责骂你。",
      },
      { text: "问为什么", deltas: { yi: 2, danqi: 1 }, feedback: "队主打量了你一眼，说道：“你还小。”" },
      { text: "拒绝", deltas: { danqi: 2, shigu: -1 }, feedback: "你没有动。队主也没有再说话。" },
    ],
  },
  {
    id: "q_secret",
    chapter: "global",
    theme: "猜忌",
    text: "同伴藏了一样东西，不想让你看见。",
    options: [
      { text: "直接问", deltas: { danqi: 1, caiji: 2 }, feedback: "他愣了一下，说是干粮。你没信，他也没再解释。" },
      { text: "暗中观察", deltas: { caiji: 2, yi: 1 }, feedback: "你看清了他什么时候拿出来，也看清了他看向哪里。" },
      { text: "装作不知道", deltas: { shigu: 2, caiji: 1 }, feedback: "有些东西不知道，反而好相处。" },
    ],
  },
  {
    id: "q_strange",
    chapter: "global",
    theme: "执念",
    text: "夜里，你看见远处有光。光不在任何一户人家里。",
    options: [
      { text: "走近看", deltas: { zhinan: 2, danqi: 1 }, feedback: "你赶路许久。光一直不远不近，像在等候你。" },
      {
        text: "记住位置就走",
        deltas: { yi: 2, zhinan: 1 },
        feedback: "你在心里记下方向。第二天再看，那里什么也没有。",
      },
      { text: "当作没看见", deltas: { shigu: 2, zhinan: -1 }, feedback: "你转过身。光在你背后停留了许久。" },
    ],
  },
  {
    id: "q_money",
    chapter: "global",
    theme: "取舍",
    text: "有人给你钱，让你替他带一句话。",
    options: [
      { text: "收钱办事", deltas: { shigu: 2, xin: -1 }, feedback: "话带到了。你不知道那句话会害了谁。" },
      { text: "不收，先做", deltas: { xin: 2, shigu: -1 }, feedback: "他看你的眼神变了。后来他又找过你一次。" },
      { text: "问清楚再定", deltas: { yi: 2, shigu: 1 }, feedback: "他支支吾吾。你把钱推了回去。" },
    ],
  },
  {
    id: "q_walk",
    chapter: "global",
    theme: "胆气",
    text: "天黑了，前路还有十里。",
    options: [
      { text: "提灯走", deltas: { danqi: 2, yi: -1 }, feedback: "灯光照出去十步。你只看十步，也够了。" },
      { text: "摸黑走", deltas: { danqi: 2, yi: 1 }, feedback: "你的脚步十分缓慢，但听见了许多白天听不见的声音。" },
      { text: "等天亮", deltas: { shigu: 1, danqi: -1 }, feedback: "你在背风处坐了一夜。有些机会，天亮了就没了。" },
    ],
  },
  {
    id: "q_trust_blade",
    chapter: "global",
    theme: "信任",
    text: "同路的人说知道一条近路，但要你先交出刀。",
    options: [
      { text: "交刀", deltas: { xin: 2, danqi: -1 }, feedback: "你把刀递过去。他掂了掂，还给你时刀把朝前。" },
      { text: "不交", deltas: { yi: 2, caiji: 1 }, feedback: "你把手按在刀柄上。他笑了笑，说那就走大路。" },
      { text: "一起走", deltas: { shigu: 1, xin: 1 }, feedback: "你们并排走，谁也没再提刀的事。" },
    ],
  },
  {
    id: "q_share_extra",
    chapter: "global",
    theme: "规矩",
    text: "分粮时，有人多拿了一把。",
    options: [
      { text: "当众揭穿", deltas: { danqi: 2, shigu: -1 }, feedback: "你把他的手按住。队伍安静下来。" },
      { text: "私下补上", deltas: { shigu: 2, huiyin: 1 }, feedback: "你从自己的份里补了。没人知道，你知道。" },
      { text: "装作没看见", deltas: { yi: 1, huiyin: -1 }, feedback: "你移开目光。那把粮在他袖子里，硌得你难受。" },
    ],
  },
  {
    id: "q_hunger_wheat",
    chapter: "global",
    theme: "饥饿",
    text: "三天没吃东西，田里的麦还没熟。",
    options: [
      { text: "割一把", deltas: { danqi: 1, xin: -1 }, feedback: "青麦嚼起来发涩。你吃了一半，把另一半塞进怀里。" },
      { text: "再等等", deltas: { shigu: 2, zhinan: 1 }, feedback: "你坐在田边等到天黑。肚子叫得比风还响。" },
      { text: "找主家买", deltas: { xin: 2, shigu: 1 }, feedback: "主家收了钱，给了你一小捆。他说，别让人看见。" },
    ],
  },
  {
    id: "q_credit_name",
    chapter: "global",
    theme: "名声",
    text: "有人要把你的名字写进功劳簿。",
    options: [
      { text: "让他写", deltas: { shigu: 2, caiji: 1 }, feedback: "你的名字落在纸上。从此有人会照着这个名字找你。" },
      { text: "推掉", deltas: { xin: 2, shigu: -1 }, feedback: "你说不是一个人的功劳。他看了你一会儿，把笔放下。" },
      { text: "写成死人的名字", deltas: { yi: 2, zhinan: 1 }, feedback: "他照做了。你在旁边站着，像在给自己上坟。" },
    ],
  },
  {
    id: "q_road_home",
    chapter: "global",
    theme: "退路",
    text: "前面是战场，后面是家。",
    options: [
      { text: "回头", deltas: { huiyin: 2, danqi: -1 }, feedback: "你往回走。身后的鼓声越来越远。" },
      { text: "继续", deltas: { danqi: 2, zhinan: 1 }, feedback: "你没有回头。家在后头，像一盏没吹灭的灯。" },
      { text: "留一封信", deltas: { shigu: 1, huiyin: 1 }, feedback: "你把信压在灶台边，没有写落款。" },
    ],
  },
  {
    id: "q_wounded",
    chapter: "global",
    theme: "同伴",
    text: "同伴走不动了，追兵在后。",
    options: [
      { text: "背他", deltas: { huiyin: 2, danqi: 1 }, feedback: "你把他背上肩。他咬着牙，没喊疼。" },
      {
        text: "留下药和粮",
        deltas: { shigu: 2, huiyin: -1 },
        feedback: "你没有回头。走出很长一段路，还能听见他咳嗽。",
      },
      { text: "一起躲", deltas: { yi: 2, huiyin: 1 }, feedback: "你们躲进沟里。追兵的马蹄从头顶过去。" },
    ],
  },
];

const CHAPTER_QUESTIONS: Question[] = [
  {
    id: "q_ch1_night",
    chapter: "ch1",
    theme: "城防",
    text: "城破前一夜，你只有时间做一件事。",
    options: [
      { text: "搬粮进城", deltas: { shigu: 2, danqi: 1 }, feedback: "你搬了半宿。手磨破了，粮保住了。" },
      { text: "把家人送出城", deltas: { huiyin: 2, shigu: -1 }, feedback: "你把他们送到城门，看着他们走远。" },
      { text: "上城头看一眼", deltas: { danqi: 1, zhinan: 1 }, feedback: "你看见城外的火，比你以为的近。" },
    ],
  },
  {
    id: "q_ch1_grain",
    chapter: "ch1",
    theme: "军府",
    text: "军需官看了你一眼，说粮不够。",
    options: [
      { text: "塞钱", deltas: { shigu: 2, xin: -1 }, feedback: "钱递过去，数字就变了。" },
      { text: "据理力争", deltas: { danqi: 2, shigu: -1 }, feedback: "你争到了粮，也争到了一个记住你名字的人。" },
      { text: "把自己的那份让出去", deltas: { huiyin: 2, danqi: -1 }, feedback: "你饿了一夜。有人看见了，没说话。" },
    ],
  },
  {
    id: "q_ch1_thief",
    chapter: "ch1",
    theme: "流民",
    text: "流民队里有人偷粮，被抓住了。",
    options: [
      { text: "按规矩处置", deltas: { shigu: 2, caiji: 1 }, feedback: "队伍安静下来。没有人再敢多看粮袋一眼。" },
      { text: "放他走", deltas: { huiyin: 2, shigu: -1 }, feedback: "他磕了个头，消失在夜里。你不确定他会不会回来。" },
      { text: "问清楚再定", deltas: { yi: 2 }, feedback: "他说是为了孩子。你去看了，是真的。" },
    ],
  },
  {
    id: "q_ch1_offer",
    chapter: "ch1",
    theme: "投靠",
    text: "有人劝你投靠一方势力，说能保你活命。",
    options: [
      { text: "答应", deltas: { shigu: 2 }, feedback: "你有了靠山，也有了一根绳子。" },
      { text: "先问条件", deltas: { yi: 2, shigu: 1 }, feedback: "条件问清楚了，你反而更犹豫。" },
      { text: "拒绝", deltas: { danqi: 2, caiji: -1 }, feedback: "他耸耸肩走了。你知道自己会后悔，但暂时不。" },
    ],
  },

  {
    id: "q_ch2_convoy",
    chapter: "ch2",
    theme: "粮车",
    text: "粮车在渡口被扣了。你手里只有一天。",
    options: [
      { text: "等放行", deltas: { xin: 2, danqi: -1 }, feedback: "你等了一天。车没动，但你知道了扣车的是谁。" },
      { text: "改道", deltas: { shigu: 2, yi: 1 }, feedback: "你带着车绕了远路。多走两天，少了一次盘问。" },
      { text: "弃车保人", deltas: { huiyin: 2, shigu: -1 }, feedback: "车留下了。人走了。车夫回头看了你一眼。" },
    ],
  },
  {
    id: "q_ch2_roster",
    chapter: "ch2",
    theme: "名册",
    text: "香会要你把名册交出去。",
    options: [
      { text: "交", deltas: { xin: 2, caiji: -1 }, feedback: "名册交出去了。刘婆没有再提这件事。" },
      { text: "藏起来", deltas: { yi: 2, caiji: 1 }, feedback: "你把名册藏进粮袋。夜里总听见有人在翻东西。" },
      { text: "抄一份", deltas: { shigu: 2, zhinan: 1 }, feedback: "你抄到天亮。两份名册，迟早有一份会要你的命。" },
    ],
  },
  {
    id: "q_ch2_receipt",
    chapter: "ch2",
    theme: "回执",
    text: "回执到了，但你已经不在晋阳。",
    options: [
      { text: "托人取", deltas: { shigu: 2, xin: -1 }, feedback: "托的人收了钱，也收了你的把柄。" },
      { text: "自己回去", deltas: { zhinan: 2, danqi: 1 }, feedback: "你往回赶路。路途比来时更加漫长。" },
      { text: "不要了", deltas: { shigu: 1, huiyin: -1 }, feedback: "你继续往前走。有些账，不结也算结。" },
    ],
  },
  {
    id: "q_ch3_banner",
    chapter: "ch3",
    theme: "起事",
    text: "有人把一面旗递到你手里，说就等你点头。",
    options: [
      { text: "举旗", deltas: { danqi: 2, yi: -1 }, feedback: "旗举起来了。你听见人群的声音，像潮水。" },
      { text: "再等等", deltas: { yi: 2, shigu: 1 }, feedback: "你说再等等。旗还在，人却慢慢散了。" },
      { text: "报官", deltas: { xin: 2, caiji: 2, danqi: -1 }, feedback: "你连夜出城。回头时，火已经起来了。" },
    ],
  },
  {
    id: "q_ch3_old",
    chapter: "ch3",
    theme: "旧部",
    text: "旧部来投，只带了一半的人。",
    options: [
      { text: "全收", deltas: { huiyin: 2, shigu: -1 }, feedback: "你把他们都收下了。粮不够，但人够了。" },
      { text: "只收能打的", deltas: { shigu: 2, caiji: 1 }, feedback: "能打的留下了。剩下的走了，再没回来。" },
      { text: "先问来路", deltas: { yi: 2, xin: 1 }, feedback: "问到最后，有几个人自己走了。" },
    ],
  },
  {
    id: "q_ch3_leave",
    chapter: "ch3",
    theme: "去留",
    text: "河北待不下去了。往哪走？",
    options: [
      { text: "南下", deltas: { shigu: 2, yi: 1 }, feedback: "你往南走。身后的事，你决定不再回头。" },
      { text: "北上", deltas: { danqi: 2, zhinan: 1 }, feedback: "你向北前行。风更加寒冷，人也更加稀少。" },
      { text: "留下", deltas: { xin: 2, huiyin: 1 }, feedback: "你留下了。留下来的人总得有人看着。" },
    ],
  },
  {
    id: "q_ch1_watch",
    chapter: "ch1",
    theme: "夜巡",
    text: "夜巡时，你抓到城头打瞌睡的兵。",
    options: [
      { text: "报上去", deltas: { xin: 2, shigu: 1 }, feedback: "军法官记了他的名字。他再看你时，眼里没有睡意。" },
      { text: "替他顶一班", deltas: { huiyin: 2, danqi: 1 }, feedback: "你替他站到天亮。他塞给你半块饼，没说话。" },
      { text: "当没看见", deltas: { shigu: 2, caiji: 1 }, feedback: "你走过去了。脚步声在城头响得很清楚。" },
    ],
  },
  {
    id: "q_ch1_price",
    chapter: "ch1",
    theme: "粮价",
    text: "粮价一天三涨，你手里只有这点钱。",
    options: [
      { text: "现在买", deltas: { shigu: 2, danqi: -1 }, feedback: "你把钱都换成了粮。担子压在肩上，心里踏实了一点。" },
      { text: "再等等", deltas: { yi: 2, caiji: 1 }, feedback: "你等到天黑。价格又变了，你反而不敢买了。" },
      {
        text: "拿东西换",
        deltas: { shigu: 1, huiyin: 1 },
        feedback: "你用一件旧物换了两升。那人说，这年头，物比钱实在。",
      },
    ],
  },
  {
    id: "q_ch2_cart",
    chapter: "ch2",
    theme: "借车",
    text: "车夫只肯借半天车。",
    options: [
      { text: "答应", deltas: { shigu: 2, yi: -1 }, feedback: "半天就半天。你把最重的几袋先装上去。" },
      { text: "加钱", deltas: { shigu: 2, danqi: -1 }, feedback: "钱递过去，车夫改口说能借到明天。" },
      { text: "找别人", deltas: { yi: 1, zhinan: 1 }, feedback: "你问了半条街，最后还是一个老汉把车推出来。" },
    ],
  },
  {
    id: "q_ch2_porridge",
    chapter: "ch2",
    theme: "分粥",
    text: "粥不够分，锅边排着长队。",
    options: [
      { text: "先给孩子", deltas: { huiyin: 2, shigu: -1 }, feedback: "孩子们捧着碗蹲在墙根。后面的人没说话。" },
      { text: "按人头分", deltas: { xin: 2, shigu: 1 }, feedback: "一人一勺，最后锅底刮得见铁。" },
      { text: "留给明天", deltas: { yi: 2, caiji: 1 }, feedback: "你把锅盖上。有人骂了一句，没人站出来。" },
    ],
  },
  {
    id: "q_ch2_refugee",
    chapter: "ch2",
    theme: "逃户",
    text: "一个逃户求你把他藏起来。",
    options: [
      { text: "藏他", deltas: { huiyin: 2, caiji: 1 }, feedback: "你把他塞进草垛。搜的人从旁边过去，没停。" },
      { text: "拒绝", deltas: { shigu: 2, xin: -1 }, feedback: "你摇了摇头。他转身走了，没再求第二句。" },
      { text: "报官", deltas: { xin: 2, huiyin: -2 }, feedback: "差役把人带走。赏钱在手里，比石头沉。" },
    ],
  },
  {
    id: "q_ch3_camp",
    chapter: "ch3",
    theme: "营地",
    text: "营里有人抢锅，两边都动了刀。",
    options: [
      { text: "镇住", deltas: { danqi: 2, shigu: 1 }, feedback: "你把刀拍在锅沿上。两边都停了。" },
      { text: "劝开", deltas: { huiyin: 2, shigu: -1 }, feedback: "你挤到中间，把两个人推开。锅里的水洒了一地。" },
      { text: "不管", deltas: { yi: 2, caiji: 1 }, feedback: "你退到人群外。刀碰刀的声音，听得很清楚。" },
    ],
  },
  {
    id: "q_ch3_news",
    chapter: "ch3",
    theme: "消息",
    text: "两个消息对不上，你信哪个？",
    options: [
      { text: "信先到的", deltas: { xin: 2, shigu: 1 }, feedback: "你先听到的那句在脑子里扎了根，后面的都像辩解。" },
      { text: "信后到的", deltas: { yi: 2, caiji: 1 }, feedback: "后来的消息更细。细的东西，往往更像真的。" },
      { text: "两个都查", deltas: { zhinan: 2, shigu: 1 }, feedback: "你跑了两趟。两句话都有假，也都有一点真。" },
    ],
  },
  {
    id: "q_ch3_surrender",
    chapter: "ch3",
    theme: "投降",
    text: "对面派人来劝降，说降者不杀。",
    options: [
      { text: "降", deltas: { shigu: 2, danqi: -2 }, feedback: "你放下刀。对面的人笑了，笑得像早就知道。" },
      { text: "战", deltas: { danqi: 2, zhinan: 1 }, feedback: "你把刀重新握紧。来劝降的人退了两步。" },
      { text: "拖", deltas: { yi: 2, shigu: 1 }, feedback: "你说再想想。两边都开始防着你。" },
    ],
  },
];

const UNLOCK_QUESTIONS: Question[] = [
  {
    id: "q_unlock_shoufeng",
    chapter: "global",
    theme: "守",
    unlock: "end_shoufeng",
    text: "有人要离开烽燧，问你要不要一起走。",
    options: [
      { text: "留下", deltas: { xin: 2, zhinan: 1 }, feedback: "你留下了。这一夜以后，你会常常想起这个选择。" },
      { text: "一起走", deltas: { shigu: 2 }, feedback: "你走了。回头的时候，烽燧已经看不见了。" },
      { text: "送他到城门", deltas: { huiyin: 2 }, feedback: "你送到城门。他说了声谢，没有回头。" },
    ],
  },
  {
    id: "q_unlock_liumin",
    chapter: "global",
    theme: "带头",
    unlock: "end_liumin",
    text: "流民要你带头去抢一座坞堡。",
    options: [
      { text: "带头去", deltas: { danqi: 2, caiji: 1 }, feedback: "你走在最前面。身后的人跟着，像跟着一面旗。" },
      { text: "劝他们绕路", deltas: { shigu: 2, huiyin: -1 }, feedback: "你说服了大部分人。少数人走了，再没回来。" },
      { text: "自己去谈", deltas: { xin: 2, danqi: 1 }, feedback: "你一个人进了坞堡。门在你身后关上了。" },
    ],
  },
  {
    id: "q_unlock_nanxia",
    chapter: "global",
    theme: "书信",
    unlock: "end_nanxia",
    text: "路上捡到一封没写完的信。",
    options: [
      { text: "收起来", deltas: { zhinan: 2 }, feedback: "你把信收好。以后你还会再读它。" },
      { text: "找人问", deltas: { yi: 2, shigu: 1 }, feedback: "问了三个人，得到三种说法。" },
      { text: "烧了", deltas: { shigu: 2, xin: -1 }, feedback: "信烧了。灰被风吹向南方。" },
    ],
  },
];

export const QUESTIONS: Question[] = [...GLOBAL_QUESTIONS, ...CHAPTER_QUESTIONS, ...UNLOCK_QUESTIONS];

export function shuffle<T>(list: T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function pickQuestions(count: number, chapter = "global", unlocked: string[] = []): Question[] {
  const pool = QUESTIONS.filter(q => q.chapter === chapter && (!q.unlock || unlocked.includes(q.unlock)));
  const picked: Question[] = [];
  const usedThemes = new Set<string>();
  for (const q of shuffle(pool)) {
    if (usedThemes.has(q.theme)) { continue; }
    picked.push(q);
    usedThemes.add(q.theme);
    if (picked.length >= count) { break; }
  }
  return picked;
}

export function pickChapterQuestion(chapterId: string, unlocked: string[] = []): Question | null {
  return pickQuestions(1, chapterId, unlocked)[0] ?? null;
}

export function feedbackLine(deltas: Deltas): string {
  const parts: string[] = [];
  for (const key of Object.keys(deltas) as AttrKey[]) {
    const v = deltas[key] ?? 0;
    if (!v) { continue; }
    parts.push(`${ATTR_LABEL[key]} ${v > 0 ? "↑" : "↓"}`);
  }
  return parts.length ? `〔${parts.join(" · ")}〕` : "";
}
