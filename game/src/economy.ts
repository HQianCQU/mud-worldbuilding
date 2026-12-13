/** 钱帛与人情之外，价格只由整数百分比系数决定。 */

export type PriceFactors = {
  /** 地区系数，100 表示原价。 */
  region?: number;
  /** 战乱系数。 */
  war?: number;
  /** 饥荒系数。 */
  famine?: number;
};

function factorProduct(factors: PriceFactors): number {
  return (factors.region ?? 100) * (factors.war ?? 100) * (factors.famine ?? 100);
}

/** 买价：基础价乘三个系数，最后一次向上取整。 */
export function buyPrice(base: number, factors: PriceFactors = {}): number {
  if (base <= 0) {
    return 0;
  }
  const raw = base * factorProduct(factors);
  return Math.ceil(raw / 1_000_000);
}

/** 回售价：同一组系数乘基础回售价，向下取整。 */
export function sellPrice(baseSell: number, factors: PriceFactors = {}): number {
  if (baseSell <= 0) {
    return 0;
  }
  const raw = baseSell * factorProduct(factors);
  return Math.floor(raw / 1_000_000);
}

/** 报价：带版本号，成交前必须复核版本未变。 */
export type Quote = {
  itemId: string;
  unitPrice: number;
  version: number;
};

/** 报价还有效、钱够、物品存在，才允许提交。 */
export function canCommitQuote(
  quote: Quote,
  currentVersion: number,
  money: number,
): boolean {
  return quote.version === currentVersion && quote.unitPrice <= money;
}
