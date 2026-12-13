import { describe, expect, it } from "vitest";
import { buyPrice, canCommitQuote, sellPrice } from "../src/economy";

describe("地区与灾情报价", () => {
  it("基础价 20 乘 1.25 与 1.5 为 38", () => {
    expect(buyPrice(20, { region: 100, war: 125, famine: 150 })).toBe(38);
  });

  it("回售价向下取整", () => {
    expect(sellPrice(10, { region: 100, war: 125, famine: 150 })).toBe(18);
  });

  it("失效报价不成交", () => {
    const quote = { itemId: "food", unitPrice: 19, version: 3 };
    expect(canCommitQuote(quote, 3, 100)).toBe(true);
    expect(canCommitQuote(quote, 4, 100)).toBe(false);
  });

  it("钱不够不成交", () => {
    expect(canCommitQuote({ itemId: "food", unitPrice: 19, version: 1 }, 1, 18)).toBe(false);
  });
});
