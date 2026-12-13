import { game } from "./state.svelte";
import { hint, profile } from "./ui/book/state.svelte";
import { toast } from "./ui/page.svelte";
import "./style.css";
import { mount } from "svelte";
import { onDeath } from "./death";
import { bindView } from "./story";
import App from "./ui/App.svelte";
import { showChoices } from "./ui/choices/state.svelte";
import { combatHud, startCombat } from "./ui/combat/state.svelte";
import { pushGain, pushParagraph } from "./ui/log/state.svelte";
import { openTrade } from "./ui/modals/state.svelte";
import { askChapterQuestion } from "./ui/opening/setup";
import { showCover } from "./ui/opening/state.svelte";
import { setPlace } from "./ui/page.svelte";
import { autoSave, checkpoint, handleDeath, initSaves } from "./ui/session";
import { announceDelta, renderStatus } from "./ui/status/state.svelte";

// 入口：把剧情驱动接到界面上，挂上整个页面，停在封面

bindView({
  paragraph: pushParagraph,
  scene: name => {
    setPlace(name);
    if (name === "雪夜守夜") {
      hint("night", "点金色词读史注。追问与翻册不走日。", () => game.scene === name && !!game.story);
    }
  },
  notice: () => {
    if (profile.prefs.notify) { toast("年表添了新记。"); }
  },
  combatHud,
  startCombat: (pendingId, enemy, resume, snapshot) => startCombat(pendingId, enemy, resume, snapshot),
  openTrade: (pendingId, resume) => openTrade(pendingId, resume),
  chapterQuestion: (pendingId, chapterId, resume) => askChapterQuestion(pendingId, chapterId, resume),
  checkpoint: (label) => checkpoint(label),
  gain: (text) => pushGain(text),
  guide: (id, message) => hint(id, message, () => true),
  idle: () => {
    showChoices();
    renderStatus();
    announceDelta();
    autoSave();
  },
});

onDeath(handleDeath);
initSaves();
mount(App, { target: document.getElementById("app")! });
showCover();
