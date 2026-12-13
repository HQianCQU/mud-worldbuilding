import { Compiler } from "inkjs/full";
import inkSource from "../content/story.ink?raw";
import { type CombatSnapshot, ENEMIES } from "./combat";
import { agreement, dispatches } from "./data/dispatches";
import { ITEMS } from "./data/items";
import { siteName } from "./data/map";
import { die } from "./death";
import { InkContentError, validateInkSource } from "./ink-content";
import { addItem, syncInventoryToInk } from "./inventory";
import { recordObservationAt } from "./journal";
import { acceptPromise, backgrounds, flushNotice, learn, recordObservation, settle } from "./journal";
import { recordChronicle } from "./meta";
import { game, inkChanged, inkVar, setInkVar } from "./state.svelte";
import { settleOnce } from "./survival";
import { advanceDays, getDay, resetTime } from "./time";
import {
  advanceTravel,
  arriveAt,
  beginTravel,
  blockJourney,
  getJourney,
  resumeJourney,
  setCurrentRoom,
} from "./travel";
import { command, type Convoy, dates, delivery } from "./volume";

/**
 * ink 驱动：编译剧本、往下推进、处理标签。这里不碰页面，
 * 需要界面出场的地方都通过 StoryView 交出去（由 main.ts 接上）。
 */
export interface StoryView {
  paragraph(text: string): void;
  notice?(): void;
  scene(name: string): void;
  /** 显示（给名字）或收起（null）敌人血条。 */
  combatHud(enemyName: string | null): void;
  startCombat(pendingId: string, enemy: string, resume: string, snapshot?: CombatSnapshot): void;
  openTrade(pendingId: string, resume: string): void;
  chapterQuestion(pendingId: string, chapterId: string, resume: string): void;
  /** 章首检查点：写入独立的检查点槽位。 */
  checkpoint(label: string): void;
  /** 一次性引导提示（不阻断剧情）。 */
  guide?(id: string, message: string): void;
  /** 获得关键物品的金色提示。 */
  gain?(text: string): void;
  /** 剧本停在选项上，刷新选项与状态。 */
  idle(): void;
}

/** 剧本内容版本：简单哈希，用来判断旧档是否还兼容。 */
function hashText(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) {
    h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  }
  return h.toString(36);
}

export const CONTENT_VERSION = `ink-${hashText(inkSource)}`;

let view: StoryView;

export function bindView(v: StoryView): void {
  view = v;
}

// ── 待处理交互 ───────────────────────────────────────────────
// 任一时刻最多一个控制方：战斗 / 交易 / 章首提问。界面拿到的 id 是唯一凭据，
// 双击、旧页面回调、重复事件都因为 id 对不上而被忽略。

export type PendingKind = "combat" | "trade" | "chapterQuestion";

export type Pending = {
  kind: PendingKind;
  id: string;
  /** 结束后回到剧本的哪个 knot。 */
  resume: string;
  /** 交互实例序号，也用于拒绝过期回调。 */
  version: number;
  enemy?: string;
  chapterId?: string;
  /** 可序列化载荷：目前只有战斗快照。 */
  payload?: PendingPayload;
};

export type PendingPayload = { combat?: CombatSnapshot };

let pending: Pending | null = null;
let pendingSeq = 0;
/** 当前遭遇的敌人 id，由 # combat 标签写入，await_combat 建立待处理时使用。 */
let combatEnemy = "wolf";

function createPending(data: Omit<Pending, "id" | "version">): Pending {
  pendingSeq += 1;
  return { ...data, id: `ink-${pendingSeq}`, version: pendingSeq };
}

/** 更新待处理交互的载荷（战斗中每次出手后写入快照）。 */
export function setPendingPayload(payload: PendingPayload): void {
  if (!pending) {
    return;
  }
  pending = { ...pending, payload };
}

/** 当前待处理交互；没有则为 null。 */
export function getPending(): Pending | null {
  return pending;
}

/** 取走并清空某个待处理交互。id 不匹配时返回 null，调用方不执行任何动作。 */
export function resolvePending(id: string): Pending | null {
  if (!pending || pending.id !== id) {
    return null;
  }
  const resolved = pending;
  pending = null;
  return resolved;
}

export function clearPending(): void {
  pending = null;
}

/** 读档后把存档里的待处理交互装回来。 */
export function restorePending(data: Pending | null | undefined): void {
  pending = data ? createPending(data) : null;
}

/**
 * 旧存档没有待处理对象：若停在狼战等待点，补一个战斗实例。
 * 只在"没有待处理对象且 ink 停在狼战段"时生效，返回是否恢复。
 */
export function recoverLegacyWolfFight(): boolean {
  if (pending || !game.story) {
    return false;
  }
  const path = String(game.story.state?.currentPathString ?? "");
  if (!path.includes("wolf") || String(inkVar("combat_result") ?? "") !== "") {
    return false;
  }
  pending = createPending({ kind: "combat", resume: "wolf_after", enemy: "wolf" });
  return true;
}

/** 把当前待处理交互重新交给界面（读档、恢复时用）。 */
export function resumePending(): boolean {
  if (!pending) {
    return false;
  }
  dispatchPending(pending);
  return true;
}

function dispatchPending(p: Pending): void {
  if (!p) {
    return;
  }
  if (p.kind === "combat") {
    view.startCombat(p.id, p.enemy ?? "wolf", p.resume, p.payload?.combat);
    return;
  }
  if (p.kind === "trade") {
    view.openTrade(p.id, p.resume);
    return;
  }
  view.chapterQuestion(p.id, p.chapterId ?? "", p.resume);
}

// ── 剧本推进 ─────────────────────────────────────────────────

/** 把世界时钟镜像到 ink 的 day 变量，供剧情文本与存档使用。 */
export function syncTimeToInk(): void {
  if (!game.story) {
    return;
  }
  game.story.variablesState["day"] = getDay();
  inkChanged();
}

/** 重新编译剧本，开始新的一局。读档也先走这里。 */
export function compileStory(): void {
  const issues = validateInkSource(inkSource);
  if (issues.length) {
    throw new InkContentError(issues);
  }
  pending = null;

  resetTime(0);
  combatEnemy = "wolf";
  game.story = new Compiler(inkSource).Compile();
  game.ended = false;
  syncTimeToInk();
}

function tagValue(raw: string): [string, string] {
  const s = raw.trim();
  const i = s.indexOf(":");
  return i < 0 ? [s, ""] : [s.slice(0, i), s.slice(i + 1).trim()];
}

function elapse(days: number): void {
  advanceDays(days);
  syncTimeToInk();
  const today = getDay();
  const matter = game.journal.matters.find(m => m.topic === agreement.topic);
  if (matter && !matter.outcome && matter.due !== undefined && today >= matter.due) {
    const late = dispatches.find(d => d.occurrenceId === "late");
    if (late) {
      recordObservation(game.journal, { ...late, happened: matter.due });
      settle(game.journal, matter.topic, "失约", "late");
    }
  }
  const cargo = delivery(String(inkVar("cargo")) as Convoy, Number(inkVar("eta")), today);
  setInkVar("cargo", cargo);
  for (const [id, date] of Object.entries(dates)) {
    if (today < date || game.settledEvents.includes(id)) { continue; }
    if (id === "revolt") {
      const first = resolveCamp(cargo);
      if (!first) { continue; }
      if (!first.privateDebt) { setInkVar("private_debt", false); }
      setInkVar("leader", first.person);
      setInkVar("banner", first.banner);
      setInkVar("cause", first.cause);
      setInkVar("commander", first.person);
      setInkVar("standard", first.banner);
    }
    game.settledEvents.push(id);
  }
  // 起事旧闻不变，后继仅接下营印与公粮。
  if (inkVar("du_dead") && inkVar("commander") === "杜洛周") {
    const successor = resolveCamp(cargo);
    setInkVar("commander", successor?.person ?? "各营留守");
    setInkVar("standard", successor?.banner ?? "无号");
    setInkVar("private_debt", false);
  }
}
function resolveCamp(cargo: Convoy) {
  return command({
    duAlive: !inkVar("du_dead"),
    elected: !!inkVar("elected") && !inkVar("deputy_dead"),
    reserve: !!inkVar("reserve"),
    allied: !!inkVar("allied"),
    displaced: !!inkVar("displaced"),
    cargo,
  });
}
function handleTags(tags: string[]): void {
  for (const raw of tags) {
    const [key, val] = tagValue(raw);
    switch (key) {
      case "learn":
        learn(game.journal, val);
        break;
      case "promise":
        if (val === agreement.evidence) {
          acceptPromise(game.journal, { ...agreement, due: Number(inkVar("post_due")) || agreement.due });
        }
        break;
      case "observe": {
        const e = dispatches.find(d => d.occurrenceId === val);
        if (
          !e
          || !recordObservationAt(
            game.journal,
            {
              ...e,
              place: e.topic === "秋赈" ? String(inkVar("place")) : e.place,
              availableDay: val === "lost_cart" ? getDay() : e.topic === "秋赈" ? dates.rumor + 2 : undefined,
              happened: e.topic === "秋赈" && e.source === "文书"
                ? Number(inkVar("eta"))
                : e.source === "亲见"
                ? getDay()
                : val === "receipt"
                ? getDay() - 1
                : undefined,
            },
            getDay(),
            String(inkVar("place")),
          )
        ) { break; }
        if (val === "alarm") { view.paragraph(backgrounds[game.originId] ?? "西面又起了火。"); }
        if (val === "handed" || val === "release" || val === "late") {
          settle(game.journal, agreement.topic, val === "handed" ? "办妥" : val === "release" ? "放弃" : "失约", val);
        }
        break;
      }
      case "act":
      case "require":
      case "way":
      case "cost":
      case "been":
      case "chapter":
      case "hub":
      case "exit":
      case "echo":
        break;
      case "scene":
        game.scene = val;
        view.scene(val);
        break;
      case "room":
        setCurrentRoom(val);
        break;
      case "arrive":
        arriveAt(val);
        setInkVar("place", siteName(val));
        break;
      case "travel": {
        const to = String(inkVar("destination"));
        if (getJourney()?.phase === "blocked" && getJourney()?.to === to) {
          resumeJourney();
        } else if (!beginTravel(to)) {
          throw new Error("此地没有通往目的地的道路");
        }
        const trip = advanceTravel(val === "block" ? 2 : Infinity);
        if (trip?.phase === "arrived") {
          setInkVar("place", siteName(trip.to));
        } else {
          blockJourney("渡口断桥");
          setInkVar("place", "渡口");
        }
        elapse(0);
        break;
      }
      case "ship":
        if (inkVar("cargo") === "未发" || inkVar("cargo") === "扣押") {
          setInkVar("cargo", "在途");
          setInkVar("eta", getDay() + Number(val));
        }
        break;
      case "until": {
        const date = dates[val as keyof typeof dates];
        if (date === undefined) { throw new Error("年表缺项 " + val); }
        elapse(Math.max(0, date - getDay()));
        break;
      }
      case "death":
        die();
        return;
      case "chapter_end":
        break;
      case "volume_end":
        game.ended = true;
        recordChronicle(String(inkVar("route") ?? ""), getDay());
        break;
      case "combat":
        combatEnemy = val || "wolf";
        view.combatHud(ENEMIES[combatEnemy]?.name ?? combatEnemy);
        break;
      case "combat_end":
        view.combatHud(null);
        break;
      case "trade":
        // 标记交易类型，目前不参与显示；待处理对象由 await_trade 建立。
        break;
      case "checkpoint":
        view.checkpoint(val || "章首");
        break;
      case "survival": {
        settleOnce({ settled: game.settledEvents }, val, () => {
          const hp = Number(inkVar("hp")) || 0;
          game.story.variablesState["hp"] = Math.max(1, hp - 2);
          inkChanged();
          view.paragraph("〔寒夜〕寒气从脚底往上爬。你缩了缩，没缩住。");
        });

        break;
      }
      case "await_combat":
        pending = createPending({
          kind: "combat",
          resume: val || "wolf_after",
          enemy: combatEnemy,
        });
        break;
      case "await_trade":
        pending = createPending({ kind: "trade", resume: val || "dawn_choices" });
        break;
      case "await_chapter_question": {
        const [chapterId, resume] = val.split("-");
        pending = createPending({ kind: "chapterQuestion", chapterId, resume: resume || "ch1_city" });
        break;
      }
      case "item": {
        const [id, cnt] = val.split(",");
        if (id) {
          addItem(id, Number(cnt ?? 1) || 1);
          const def = ITEMS[id];
          if (def && (def.type === "信物" || def.type === "文书")) {
            view.gain?.(`〔获得 ${def.name}〕`);
          }
        }
        break;
      }
      case "money":
        game.money.qian += Number(val) || 0;
        break;
      case "day":
        elapse(Number(val) || 0);
        syncTimeToInk();
        break;
      default:
        console.error(`[ink] 未知标签 #${key}，位置 ${game.story?.state?.currentPathString ?? "?"}`);
        break;
    }
  }
}

/** 一直读到下一个需要玩家做决定的地方。 */
export function next(): void {
  const story = game.story;
  syncTimeToInk();
  syncInventoryToInk();
  while (story.canContinue) {
    const text: string = story.Continue();
    handleTags(story.currentTags ?? []);
    if (game.dead) { return; }
    syncInventoryToInk();
    syncTimeToInk();
    const t = text.trim();
    if (t) {
      view.paragraph(t);
    }
    if (pending || game.ended) {
      break;
    }
  }
  inkChanged();
  if (flushNotice(game.journal)) { view.notice?.(); }
  if (pending) {
    dispatchPending(pending);
    return;
  }
  view.idle();
}

/** 选第 i 个选项并往下读。有待处理交互时不允许再选。 */
export function choose(i: number): void {
  if (pending) {
    return;
  }
  game.story.ChooseChoiceIndex(i);
  next();
}

/** 跳到剧本里某个节点并往下读。只在结算完待处理交互后调用。 */
export function jumpTo(path: string): void {
  game.story.ChoosePathString(path);
  next();
}
