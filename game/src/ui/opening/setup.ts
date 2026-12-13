import type { WeaponId } from "../../combat";
import { FIRST_HEIRLOOM, XIANGZHONG } from "../../data/identity";
import { START_KITS } from "../../data/items";
import {
  type AttrKey,
  BASE_ATTRS,
  type Deltas,
  feedbackLine,
  type Origin,
  ORIGINS,
  pickChapterQuestion,
  pickQuestions,
  type Question,
} from "../../data/questions";
import { ORIGIN_SKILL } from "../../data/skills";
import { readProfile } from "../../guidance";
import { backgrounds, newJournal } from "../../journal";
import { loadMeta } from "../../meta";
import { seedFromClock } from "../../random";
import { game, resetRun, type RunMode, setInkVar } from "../../state.svelte";
import { jumpTo, next, resolvePending } from "../../story";
import { pushParagraph } from "../log/state.svelte";
import { freshStory } from "../session";
import { hideCover, setOptions, setup } from "./state.svelte";

// 开局准备（章首背景、出身、随机三问）与章首一问的流程，共用 #setup 这一屏

type SetupStep = { kind: "intro" } | { kind: "origin" } | { kind: "q"; q: Question };

let steps: SetupStep[] = [];
let index = 0;
let attrs: Record<AttrKey, number> = { ...BASE_ATTRS };
let origin: Origin | null = null;

export function startSetup(mode: RunMode = "normal"): void {
  hideCover();
  game.mode = mode;
  game.dead = false;
  game.runId = crypto.randomUUID?.() ?? `run-${Date.now().toString(36)}`;
  // 先清本局状态，再播种、抽题；否则 questionIds 会被 resetRun 清掉。
  resetRun();
  seedFromClock();
  const questions = pickQuestions(3, "global", loadMeta().unlockedQuestions);
  game.questionIds = questions.map(q => q.id);
  steps = [
    { kind: "intro" },
    { kind: "origin" },
    ...questions.map(q => ({ kind: "q" as const, q })),
  ];
  index = 0;
  attrs = { ...BASE_ATTRS };
  origin = null;
  setup.visible = true;
  renderStep();
}

function renderStep(): void {
  const step = steps[index];
  setup.progress = `序章准备 · ${index + 1} / ${steps.length}`;
  setup.feedback = "";
  setup.feedbackOn = false;
  setup.intro = step.kind === "intro";

  if (step.kind === "intro") {
    setup.question = "";
    setOptions([{ label: "继续", pick: advance }]);
    return;
  }

  if (step.kind === "origin") {
    setup.question = "你是从哪里来的？";
    const origins = [...ORIGINS];
    if (readProfile(localStorage).qualifications.unlocked.includes(XIANGZHONG.id)) {
      origins.push({
        ...ORIGINS[1],
        id: XIANGZHONG.id,
        name: XIANGZHONG.name,
        desc: XIANGZHONG.desc,
        deltas: XIANGZHONG.initialDeltas,
      });
    }
    setOptions(origins.map(o => ({ label: o.name, hint: o.desc, pick: () => chooseOrigin(o) })));
    return;
  }

  setup.question = step.q.text;
  setOptions(step.q.options.map(opt => ({ label: opt.text, pick: () => chooseOption(opt.deltas, opt.feedback) })));
}

function applyDeltas(target: Record<AttrKey, number>, deltas: Deltas): void {
  for (const key of Object.keys(deltas) as AttrKey[]) {
    target[key] = Math.max(0, Math.min(10, target[key] + (deltas[key] ?? 0)));
  }
}

function showFeedback(text: string): void {
  setup.feedback = text;
  setup.feedbackOn = true;
  setOptions([{ label: "继续", pick: advance }]);
}

function chooseOrigin(o: Origin): void {
  origin = o;
  game.originId = o.id;
  game.journal = newJournal(o.id);
  applyDeltas(attrs, o.deltas);
  showFeedback(`${feedbackLine(o.deltas)}　${o.desc}`);
}

function chooseOption(deltas: Deltas, feedback: string): void {
  applyDeltas(attrs, deltas);
  showFeedback(`${feedbackLine(deltas)}　${feedback}`);
}

function advance(): void {
  index++;
  if (index >= steps.length) {
    finishSetup();
    return;
  }
  renderStep();
}

/** 三问答完：编译剧本，写入属性、出身、技能和初始行囊，开始序章。 */
function finishSetup(): void {
  setup.visible = false;
  try {
    freshStory();
    for (const key of Object.keys(attrs) as AttrKey[]) {
      setInkVar(key, attrs[key]);
    }
    if (origin) {
      setInkVar("yinji", origin.name);
      setInkVar("weapon", origin.weapon);
      setInkVar("armor", origin.armor);
      setInkVar("pin", origin.pin);
      const startSkill = ORIGIN_SKILL[origin.id];
      game.skills = startSkill ? [startSkill] : [];
      if (attrs.yi >= 6) { game.skills.push("shiting"); }

      game.equipped = { weapon: origin.weapon as WeaponId, armor: origin.armor, trinket: "", charm: "" };
      const kit = START_KITS[origin.id] ?? START_KITS.bianmin;
      if (kit) {
        game.inventory = kit.items.map(i => ({ ...i }));
        game.money = { qian: kit.qian, bo: kit.bo, renqing: kit.renqing };
      }
    }
    setInkVar("heirloom", loadMeta().endings.includes(FIRST_HEIRLOOM.unlockEnding));
    next();
  } catch (e) {
    console.error(e);
    pushParagraph("启动失败：" + String((e as Error).message ?? e));
  }
}

/** 章首一问：剧本里 `# await_chapter_question:章-回到的节点` 触发，答完跳回 resume。 */
export function askChapterQuestion(pendingId: string, chapterId: string, resume: string): void {
  const q = pickChapterQuestion(chapterId, loadMeta().unlockedQuestions);
  if (!q || !resume) {
    // 题目缺失也要把待处理交互取走，否则会一直卡住剧情。
    const p = resolvePending(pendingId);
    if (p && p.resume) { jumpTo(p.resume); }
    return;
  }
  setup.visible = true;
  setup.progress = "章首 · 一问";
  setup.feedback = "";
  setup.feedbackOn = false;
  setup.intro = false;
  game.chapterQuestionIds.push(q.id);
  setup.question = game.journal.knowledge.map(k => backgrounds[k]).filter(Boolean).join(" ") + " " + q.text;
  setOptions(q.options.map(opt => ({
    label: opt.text,
    pick: () => {
      const keys: AttrKey[] = ["huiyin", "caiji", "danqi", "shigu", "xin", "yi", "zhinan"];
      for (const key of keys) {
        const delta = opt.deltas[key] ?? 0;
        if (!delta) { continue; }
        const cur = Number(game.story.variablesState[key]) || 0;
        setInkVar(key, Math.max(0, Math.min(10, cur + delta)));
      }
      setup.feedback = `${feedbackLine(opt.deltas)}　${opt.feedback}`;
      setup.feedbackOn = true;
      setOptions([{
        label: "继续",
        pick: () => {
          const p = resolvePending(pendingId);
          if (!p) { return; }
          setup.visible = false;
          jumpTo(p.resume || resume);
        },
      }]);
    },
  })));
}
