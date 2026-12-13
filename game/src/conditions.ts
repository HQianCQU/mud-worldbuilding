/**
 * 网状选择的条件与判定。条件表达式支持：
 * - 比较：xin >= 5、yi < 3
 * - 组合：a && b、a || b、!a
 * - 裸变量：echo_iron
 */

export type FactValue = number | boolean;
export type Facts = Record<string, FactValue>;

function compare(left: number, op: string, right: number): boolean {
  switch (op) {
    case ">=":
      return left >= right;
    case "<=":
      return left <= right;
    case ">":
      return left > right;
    case "<":
      return left < right;
    case "==":
      return left === right;
    case "!=":
      return left !== right;
    default:
      return false;
  }
}

function evalLeaf(expr: string, facts: Facts): boolean {
  let text = expr.trim();
  let negate = false;
  while (text.startsWith("!")) {
    negate = !negate;
    text = text.slice(1).trim();
  }
  const m = text.match(/^([A-Za-z_]\w*)\s*(>=|<=|==|!=|>|<)\s*(-?\d+)$/);
  let value: boolean;
  if (m) {
    value = compare(Number(facts[m[1]] ?? 0), m[2], Number(m[3]));
  } else {
    value = Boolean(facts[text] ?? false);
  }
  return negate ? !value : value;
}

/** 求值一个条件表达式；空表达式视为真。 */
export function evalCondition(expr: string, facts: Facts): boolean {
  const text = expr.trim();
  if (!text) {
    return true;
  }
  const orParts = text.split("||").map(s => s.trim()).filter(Boolean);
  if (orParts.length > 1) {
    return orParts.some(p => evalCondition(p, facts));
  }
  const andParts = text.split("&&").map(s => s.trim()).filter(Boolean);
  if (andParts.length > 1) {
    return andParts.every(p => evalCondition(p, facts));
  }
  return evalLeaf(text, facts);
}

export type Outcome = "success" | "narrow" | "fail";

/** 差值 ≥0 成，−3 至 −1 勉强，≤−4 败。 */
export function outcomeOfDelta(delta: number): Outcome {
  if (delta >= 0) {
    return "success";
  }
  if (delta >= -3) {
    return "narrow";
  }
  return "fail";
}

/** 非战斗风险判定：d20 + 属性 + 品级 − 12 − 对方属性。 */
export function riskDelta(roll: number, attr: number, pin = 0, opposing = 0): number {
  return roll + attr + pin - 12 - opposing;
}
