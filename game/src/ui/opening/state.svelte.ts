import { loadMeta } from "../../meta";
import { hasSave } from "../../save";

// 封面与 #setup 这一屏（开局准备、章首一问）的显示状态

export const cover = $state({ visible: true, hasSave: false, remembered: 0 });

export type SetupOption = { label: string; hint?: string; pick: () => void };

export const setup = $state({
  visible: false,
  progress: "",
  /** 为真时显示章首背景三段，否则显示 question。 */
  intro: false,
  question: "",
  feedback: "",
  feedbackOn: false,
  options: [] as SetupOption[],
  /** 每换一组选项加一，让按钮重新生成。 */
  optionsKey: 0,
});

export function setOptions(options: SetupOption[]): void {
  setup.options = options;
  setup.optionsKey++;
}

export function showCover(): void {
  setup.visible = false;
  cover.visible = true;
  cover.hasSave = hasSave();
  cover.remembered = loadMeta().unlockedQuestions.length;
}

export function hideCover(): void {
  cover.visible = false;
}
