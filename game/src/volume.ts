// 冬夜为第零日。年表锚点只用于章间留白，路程与办事一律逐日推进。
export const dates = {
  spring: 90,
  fall: 455,
  relief: 600,
  seal: 609,
  rumor: 610,
  revolt: 620,
  leftCity: 760,
  succession: 980,
  heyin: 1550,
  ye: 1670,
  defeat: 1700,
};
export const seal = dates.seal;
export type Convoy = "未发" | "在途" | "扣押" | "截走" | "到营" | "迟到";
export function delivery(state: Convoy, eta: number, today: number): Convoy {
  if (state !== "在途" || eta <= 0 || today < eta) { return state; }
  return eta < seal ? "到营" : "迟到";
}

export type Camp = {
  duAlive: boolean;
  elected: boolean;
  reserve: boolean;
  allied: boolean;
  displaced: boolean;
  cargo: Convoy;
};
export type Command = { person: string; banner: string; cause: string; privateDebt: boolean };
export function command(c: Camp): Command | null {
  const fed = c.cargo === "到营";
  if (!c.displaced && fed) { return null; }
  const cause = fed ? "受赈户已安置，异地失田者仍在集结" : "降户失粮，诸营自保";
  if (c.duAlive) { return { person: "杜洛周", banner: "真王", cause, privateDebt: true }; }
  if (c.elected && c.reserve) { return { person: "代领营兵的韩队主", banner: "归镇", cause, privateDebt: false }; }
  if (c.allied) { return { person: "诸营推举的议事人", banner: "合营", cause, privateDebt: false }; }
  return null;
}
