export type MapNode = { id: string; name: string; x: number; y: number; desc: string };
export type MapRoute = { a: string; b: string; days: number };

export const MAP_NODES: MapNode[] = [
  { id: "huaishuo", name: "怀朔", x: 18, y: 40, desc: "六镇之一。你的起点，烽燧还在。" },
  { id: "jinyang", name: "晋阳", x: 42, y: 27, desc: "汾水穿过晋阳盆地。北去的商旅在这里换马。" },
  { id: "luoyang", name: "洛阳", x: 62, y: 43, desc: "旧都。门阀与佛寺都在这里。" },
  { id: "ye", name: "邺", x: 80, y: 24, desc: "河北的中心。" },
];

export const MAP_ROUTES: MapRoute[] = [
  { a: "huaishuo", b: "jinyang", days: 6 },
  { a: "huaishuo", b: "luoyang", days: 12 },
  { a: "jinyang", b: "ye", days: 4 },
];

export function nodeById(id: string): MapNode | undefined {
  return MAP_NODES.find(n => n.id === id);
}

export function routeBetween(a: string, b: string): MapRoute | undefined {
  return MAP_ROUTES.find(r => (r.a === a && r.b === b) || (r.a === b && r.b === a));
}
