export type AttrKey = 'huiyin' | 'caiji' | 'danqi' | 'shigu' | 'xin' | 'yi' | 'zhinan'

export type Deltas = Partial<Record<AttrKey, number>>

export const ATTR_LABEL: Record<AttrKey, string> = {
  huiyin: '恻隐',
  caiji: '猜忌',
  danqi: '胆气',
  shigu: '世故',
  xin: '信',
  yi: '疑',
  zhinan: '执念'
}

export const BASE_ATTRS: Record<AttrKey, number> = {
  huiyin: 3, caiji: 1, danqi: 4, shigu: 2, xin: 2, yi: 2, zhinan: 1
}

export type Origin = {
  id: string
  name: string
  desc: string
  deltas: Deltas
  weapon: 'dao' | 'gong' | 'jian' | 'shuo' | 'gun' | 'quan'
  armor: string
  pin: number
}

export const ORIGINS: Origin[] = [
  {
    id: 'junhu',
    name: '怀朔军户孤儿',
    desc: '你从会走路起就在烽燧上跑。刀是旧的，甲是补的。',
    deltas: { danqi: 2, shigu: -1 },
    weapon: 'dao', armor: '轻甲', pin: 3
  },
  {
    id: 'bianmin',
    name: '武川边民少年',
    desc: '你在山里长大。弓比锄头熟，路比人多。',
    deltas: { danqi: 1, huiyin: 1, shigu: -2 },
    weapon: 'gong', armor: '布衣', pin: 2
  },
  {
    id: 'taixuesheng',
    name: '洛阳太学生',
    desc: '你读过书，也见过书里没写的东西。',
    deltas: { yi: 2, shigu: 1, danqi: -1 },
    weapon: 'jian', armor: '布衣', pin: 2
  }
]

export type QuestionOption = {
  text: string
  deltas: Deltas
  feedback: string
}

export type Question = {
  id: string
  theme: string
  text: string
  options: QuestionOption[]
}

export const QUESTIONS: Question[] = [
  {
    id: 'q_night_guest', theme: '恻隐',
    text: '雪夜，有人敲门求宿。门一开，风就会灌进来。',
    options: [
      { text: '开门收留', deltas: { huiyin: 2, danqi: -1 }, feedback: '你把门打开了。雪灌进来，但人进来了。' },
      { text: '隔着门问清楚', deltas: { yi: 2 }, feedback: '你听出他话里的停顿——他不是一个人来的。' },
      { text: '不开', deltas: { shigu: 2, huiyin: -1 }, feedback: '你听见他在门外站了很久，才走。' }
    ]
  },
  {
    id: 'q_food', theme: '分配',
    text: '只剩一袋粮，四个人吃。',
    options: [
      { text: '平分', deltas: { huiyin: 2, shigu: -1 }, feedback: '四个人都活着，但明天谁都走不快。' },
      { text: '按出力分', deltas: { shigu: 2, huiyin: -1 }, feedback: '没人说话。分到最少的那个人，把碗放下了。' },
      { text: '自己多留一份', deltas: { danqi: 1, caiji: 1, huiyin: -1 }, feedback: '你把多的那份藏在怀里，一路上都觉得有人在看你。' }
    ]
  },
  {
    id: 'q_liar', theme: '识人',
    text: '有个人在说谎。你看出来了。',
    options: [
      { text: '当场揭穿', deltas: { danqi: 2, shigu: -1 }, feedback: '他脸红了，周围的人却开始防着你。' },
      { text: '记下，不说', deltas: { yi: 2, shigu: 1 }, feedback: '你什么都没说。这句话以后会用得上。' },
      { text: '信他', deltas: { xin: 2, yi: -1 }, feedback: '万一他是真的呢。你把这句话在心里放了一夜。' }
    ]
  },
  {
    id: 'q_book', theme: '古说',
    text: '有人塞给你一卷旧书，说“看了会倒霉”。',
    options: [
      { text: '留着读', deltas: { xin: 2, zhinan: 1 }, feedback: '你读到半夜。有些字不认识，但句子记住了。' },
      { text: '烧了', deltas: { yi: 2, xin: -1 }, feedback: '纸烧得很快。灰里有一个字没烧干净。' },
      { text: '拿去换钱', deltas: { shigu: 2, xin: -1 }, feedback: '书贾给了你一个好价钱，还多问了一句：还有没有。' }
    ]
  },
  {
    id: 'q_shortcut', theme: '冒险',
    text: '面前有两条路：山路近，官道远。',
    options: [
      { text: '走山路', deltas: { danqi: 2 }, feedback: '山里很静。静得能听见自己的心跳。' },
      { text: '绕官道', deltas: { shigu: 1, yi: 1 }, feedback: '官道上人多，消息也多。你多走了半天，多得了几句话。' },
      { text: '跟着陌生人走', deltas: { xin: 1, danqi: 1 }, feedback: '他走得很快，没有回头。你跟上了。' }
    ]
  },
  {
    id: 'q_order', theme: '服从',
    text: '队主下令：把城下那几个人赶走。',
    options: [
      { text: '照办', deltas: { shigu: 2, danqi: -1 }, feedback: '你照做了，动作很轻。没人夸你，也没人骂你。' },
      { text: '问为什么', deltas: { yi: 2, danqi: 1 }, feedback: '队主看了你一眼，说：“你还小。”' },
      { text: '拒绝', deltas: { danqi: 2, shigu: -1 }, feedback: '你没有动。队主也没有再说话。' }
    ]
  },
  {
    id: 'q_secret', theme: '猜忌',
    text: '同伴藏了一样东西，不想让你看见。',
    options: [
      { text: '直接问', deltas: { danqi: 1, caiji: 2 }, feedback: '他愣了一下，说是干粮。你没信，他也没再解释。' },
      { text: '暗中观察', deltas: { caiji: 2, yi: 1 }, feedback: '你看清了他什么时候拿出来，也看清了他看向哪里。' },
      { text: '装作不知道', deltas: { shigu: 2, caiji: 1 }, feedback: '有些东西不知道，反而好相处。' }
    ]
  },
  {
    id: 'q_strange', theme: '执念',
    text: '夜里，你看见远处有光。光不在任何一户人家里。',
    options: [
      { text: '走近看', deltas: { zhinan: 2, danqi: 1 }, feedback: '你走了很久。光一直不远不近，像在等你。' },
      { text: '记住位置就走', deltas: { yi: 2, zhinan: 1 }, feedback: '你在心里记下方向。第二天再看，那里什么也没有。' },
      { text: '当作没看见', deltas: { shigu: 2, zhinan: -1 }, feedback: '你转过身。光在你背后停了很久。' }
    ]
  },
  {
    id: 'q_money', theme: '取舍',
    text: '有人给你钱，让你替他带一句话。',
    options: [
      { text: '收钱办事', deltas: { shigu: 2, xin: -1 }, feedback: '话带到了。你不知道那句话会害了谁。' },
      { text: '不收，先做', deltas: { xin: 2, shigu: -1 }, feedback: '他看你的眼神变了。后来他又找过你一次。' },
      { text: '问清楚再定', deltas: { yi: 2, shigu: 1 }, feedback: '他支支吾吾。你把钱推了回去。' }
    ]
  },
  {
    id: 'q_walk', theme: '胆气',
    text: '天黑了，前路还有十里。',
    options: [
      { text: '提灯走', deltas: { danqi: 2, yi: -1 }, feedback: '灯光照出去十步。你只看十步，也够了。' },
      { text: '摸黑走', deltas: { danqi: 2, yi: 1 }, feedback: '你走得很慢，但听见了很多白天听不见的东西。' },
      { text: '等天亮', deltas: { shigu: 1, danqi: -1 }, feedback: '你在背风处坐了一夜。有些机会，天亮了就没了。' }
    ]
  }
]

export function shuffle<T>(list: T[]): T[] {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function pickQuestions(count: number): Question[] {
  const picked: Question[] = []
  const usedThemes = new Set<string>()
  for (const q of shuffle(QUESTIONS)) {
    if (usedThemes.has(q.theme)) continue
    picked.push(q)
    usedThemes.add(q.theme)
    if (picked.length >= count) break
  }
  return picked
}

export function feedbackLine(deltas: Deltas): string {
  const parts: string[] = []
  for (const key of Object.keys(deltas) as AttrKey[]) {
    const v = deltas[key] ?? 0
    if (!v) continue
    parts.push(`${ATTR_LABEL[key]} ${v > 0 ? '↑' : '↓'}`)
  }
  return parts.length ? `〔${parts.join(' · ')}〕` : ''
}
