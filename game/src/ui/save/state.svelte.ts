import { listSlots } from "../../save";
import type { SlotInfo } from "../../save-store";

// 存读档槽位面板

export const slots = $state({
  open: false,
  mode: "load" as "save" | "load",
  items: [] as SlotInfo[],
});

export function openSlots(mode: "save" | "load"): void {
  slots.mode = mode;
  refreshSlots();
  slots.open = true;
}

export function refreshSlots(): void {
  slots.items = listSlots();
}

export function closeSlots(): void {
  slots.open = false;
}
