export type ItemType = '消耗' | '文书' | '信物'

export type ItemEffect = {
  hp?: number
  st?: number
  qi?: number
}

export type ItemDef = {
  id: string
  name: string
  type: ItemType
  desc: string
  price: number
  sell: number
  effect?: ItemEffect
}

export const ITEMS: Record<string, ItemDef> = {
  food: {
    id: 'food', name: '干粮', type: '消耗',
    desc: '一块硬得能砸死人的饼。吃了回一点体力。',
    price: 10, sell: 4, effect: { st: 3, hp: 2 }
  },
  medicine: {
    id: 'medicine', name: '伤药', type: '消耗',
    desc: '味道很冲。伤得重的时候，它比什么都实在。',
    price: 40, sell: 18, effect: { hp: 15 }
  },
  wine: {
    id: 'wine', name: '浊酒', type: '消耗',
    desc: '便宜的酒。暖身子，也壮胆。',
    price: 25, sell: 10, effect: { qi: 3, hp: 3 }
  },
  fire: {
    id: 'fire', name: '火折', type: '消耗',
    desc: '一吹就亮。雪夜里，有火和没火是两种命。',
    price: 5, sell: 2
  },
  cloth: {
    id: 'cloth', name: '布', type: '消耗',
    desc: '一匹粗布。乱世里，布比钱好使。',
    price: 60, sell: 30
  },
  book: {
    id: 'book', name: '旧书', type: '文书',
    desc: '来路不明的一卷书。有些字不认识。',
    price: 30, sell: 15
  }
}

export type StartKit = {
  items: { id: string; count: number }[]
  qian: number
  bo: number
  renqing: number
}

export const START_KITS: Record<string, StartKit> = {
  junhu: {
    items: [{ id: 'food', count: 2 }, { id: 'fire', count: 1 }, { id: 'medicine', count: 1 }],
    qian: 20, bo: 0, renqing: 0
  },
  bianmin: {
    items: [{ id: 'food', count: 2 }, { id: 'medicine', count: 1 }],
    qian: 10, bo: 0, renqing: 0
  },
  taixuesheng: {
    items: [{ id: 'book', count: 1 }, { id: 'food', count: 1 }],
    qian: 30, bo: 0, renqing: 0
  }
}

export type TradeGood = { id: string; price: number }

export const TRADE_GOODS: TradeGood[] = [
  { id: 'food', price: 10 },
  { id: 'medicine', price: 40 },
  { id: 'wine', price: 25 },
  { id: 'fire', price: 5 },
  { id: 'cloth', price: 60 }
]
