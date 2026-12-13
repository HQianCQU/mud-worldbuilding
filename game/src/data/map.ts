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
    arrival: "邺城的门外排着粮车。城门守军查得很细，往东还有一段路才到降户营。",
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
