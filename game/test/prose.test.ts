import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = readFileSync(new URL("../content/story.ink", import.meta.url), "utf8");
const lines = source.split("\n");

function offenders(re: RegExp): string[] {
  return lines.flatMap((line, i) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("===") || trimmed.startsWith("//")) { return []; }
    // 只看正文：去掉标签、变量赋值、跳转和选项里的标签部分。
    const prose = trimmed
      .replace(/#[^#]*$/, "")
      .replace(/^[+*]\s*(\{[^}]*\}\s*)?/, "")
      .replace(/\{[^}]*\}/g, "")
      .replace(/^~\s*.*$/, "")
      .replace(/^->\s*.*$/, "");
    return re.test(prose) ? [`L${i + 1}: ${trimmed}`] : [];
  });
}

describe("文本文风", () => {
  it("对话提示不用「说：/问：/喊：」", () => {
    expect(offenders(/说[：，]|问[：，]|喊[：，]/)).toEqual([]);
  });

  it("不用「很/太 + 单字形容词」", () => {
    expect(offenders(/(很|太)(冷|热|黑|白|红|亮|暗|湿|干|硬|轻|重|旧|新|破|好|坏|远|近|高|低|深|浅|大|小|多|少|长|短)/))
      .toEqual([]);
  });
});
