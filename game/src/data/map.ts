export type MapNode = { id: string; name: string; x: number; y: number; desc: string; arrival?: string };
export type MapRoute = { a: string; b: string; days: number };

export const MAP_NODES: MapNode[] = [
  {
    id: "huaishuo",
    name: "怀朔",
    x: 18,
    y: 40,
    desc: "六镇之一。你的起点，烽燧还在。",
    arrival: "城门洞里灌着风。长街往西通向军府，往北是城墙，街角有个茶棚。",
  },
  {
    id: "post",
    name: "南下驿站",
    x: 25,
    y: 28,
    desc: "怀朔以南的第一处驿站。往西是晋阳，往南是洛阳。",
    arrival: "驿站只剩半间马棚。槽里的草是湿的，墙根蹲着几个等车的流民。往西是晋阳，往南是洛阳。",
  },
  {
    id: "jinyang",
    name: "晋阳",
    x: 42,
    y: 27,
    desc: "汾水穿过晋阳盆地。北去的商旅在这里换马。",
    arrival: "汾水从城边过去，河面浮着碎冰。城门里是粮仓与军府，街上到处是运粮的车辙。",
  },
  {
    id: "luoyang",
    name: "洛阳",
    x: 62,
    y: 43,
    desc: "旧都。门阀与佛寺都在这里。",
    arrival: "洛阳的城墙比怀朔高得多。寺塔的影子压在坊墙上，街上的人说话都压着声。",
  },
  {
    id: "ye",
    name: "邺",
    x: 80,
    y: 24,
    desc: "河北的中心。",
    arrival: "邺城的门外排着粮车。城门守军盘查得十分仔细，往东还有一段路才到降户营。",
  },
  {
    id: "camp",
    name: "降户营",
    x: 56,
    y: 14,
    desc: "河北的降户安置点。营地尚未建立时，这里只是片空地。",
    arrival: "营与营之间隔着烧过的空地，风一吹，灰就起来。有人蹲在空锅边，有人在等一车不会来的粮。",
  },
];

export const MAP_ROUTES: MapRoute[] = [
  { a: "huaishuo", b: "post", days: 3 },
  { a: "post", b: "jinyang", days: 3 },
  { a: "post", b: "luoyang", days: 9 },
  { a: "post", b: "camp", days: 4 },
  { a: "jinyang", b: "ye", days: 4 },
  { a: "ye", b: "camp", days: 1 },
];

export function nodeById(id: string): MapNode | undefined {
  return MAP_NODES.find(n => n.id === id);
}

export function routeBetween(a: string, b: string): MapRoute | undefined {
  return MAP_ROUTES.find(r => (r.a === a && r.b === b) || (r.a === b && r.b === a));
}

/** 稳定地点标识；地名只用于显示。 */
export type SiteId = "huaishuo" | "post" | "jinyang" | "luoyang" | "ye" | "camp";

export function siteName(id: string): string {
  return MAP_NODES.find(n => n.id === id)?.name ?? id;
}

/** 从某地出发的路段（有向）。 */
export function roadsFrom(id: string): MapRoute[] {
  return MAP_ROUTES.filter(r => r.a === id);
}

export function road(from: string, to: string): MapRoute | undefined {
  return MAP_ROUTES.find(r => r.a === from && r.b === to);
}

// ── 房间与出口（specs/03 房间层）──────────────────────────────
// 地区 → 地点 → 房间。普通城内移动零日；秘密出口按条件开放。

export type RoomExit = {
  id: string;
  /** 显示给玩家的方向，如「往西」「登墙」。 */
  dir: string;
  target: string;
  name?: string;
  /** 单向出口：只能去，不能原路回来。 */
  oneWay?: boolean;
  /** 开放条件；不满足时不显示、不可走。 */
  requires?: string;
};

export type Room = {
  id: string;
  name: string;
  desc: string;
  exits: RoomExit[];
};

/** 怀朔城内最小房间图。 */
export const ROOMS: Record<string, Record<string, Room>> = {
  huaishuo: {
    gate: {
      id: "gate",
      name: "城门",
      desc: "城门洞里灌着风。长街往西通向军府，往北是城墙，街角有个茶棚。",
      exits: [
        { id: "to_street", dir: "沿街入镇", target: "street" },
        { id: "to_wall", dir: "往北门墙根走", target: "wall", requires: "found_wall" },
      ],
    },
    street: {
      id: "street",
      name: "长街",
      desc: "进城门是一条长街，雪水从屋檐往下滴。往西是军府，往北是城墙，往南是城门。",
      exits: [
        { id: "to_junfu", dir: "往西去军府", target: "junfu" },
        { id: "to_wall", dir: "往北去墙根", target: "wall" },
        { id: "to_tea", dir: "往南去茶棚", target: "tea" },
        { id: "to_gate", dir: "回城门口", target: "gate" },
      ],
    },
    junfu: {
      id: "junfu",
      name: "军府院前",
      desc: "军府院墙十分高大，墙头插着几面褪色的旗。队伍从仓门一直排到街上。",
      exits: [{ id: "to_street", dir: "回长街", target: "street" }],
    },
    wall: {
      id: "wall",
      name: "北门墙根",
      desc: "墙根背阴，雪化得慢。三根铁柱半埋在泥雪里，露出的一截发黑。",
      exits: [{ id: "to_street", dir: "回长街", target: "street" }],
    },
    tea: {
      id: "tea",
      name: "街角茶棚",
      desc: "茶棚四面漏风，炉子上的水半开不开。几张破桌，坐着几个等消息的人。",
      exits: [{ id: "to_street", dir: "回长街", target: "street" }],
    },
  },
  post: {
    post: {
      id: "post",
      name: "南下驿站",
      desc: "驿站只剩半间马棚。槽里的草是湿的，墙根蹲着几个等车的流民。",
      exits: [],
    },
  },
  jinyang: {
    jinyang: {
      id: "jinyang",
      name: "晋阳",
      desc: "汾水从城边过去，河面浮着碎冰。街上到处是运粮的车辙。",
      exits: [],
    },
  },
  luoyang: {
    luoyang: {
      id: "luoyang",
      name: "洛阳",
      desc: "寺塔的影子压在坊墙上，街上的人说话都压着声。",
      exits: [],
    },
  },
  ye: {
    ye: {
      id: "ye",
      name: "邺",
      desc: "城门外排着粮车。守军盘查得十分仔细。",
      exits: [],
    },
  },
  camp: {
    camp: {
      id: "camp",
      name: "降户营",
      desc: "营与营之间隔着烧过的空地，风一吹，灰就起来。",
      exits: [],
    },
  },
};

export function roomOf(site: string, room: string): Room | undefined {
  return ROOMS[site]?.[room];
}

export function defaultRoom(site: string): string {
  const rooms = ROOMS[site];
  if (!rooms) { return "gate"; }
  return Object.keys(rooms)[0] ?? "gate";
}
