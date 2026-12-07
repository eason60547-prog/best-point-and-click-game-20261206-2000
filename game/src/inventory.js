// inventory.js — the inventory strip: what Wren carries, what is selected,
// and the screen rectangles of the slots (for hit-testing in main.js).

import { state, ITEMS } from './state.js';

export const BAR = { x: 0, y: 724, w: 1280, h: 76 };
export const SLOT = { w: 150, h: 60, gap: 12 };

export function hasItem(id) {
  return state.inventory.includes(id);
}

export function addItem(id) {
  if (!hasItem(id)) state.inventory.push(id);
}

export function selectItem(id) {
  state.selected = state.selected === id ? null : id;
}

export function slotRect(index) {
  const totalW = state.inventory.length * (SLOT.w + SLOT.gap) - SLOT.gap;
  const startX = (1280 - totalW) / 2;
  return { x: startX + index * (SLOT.w + SLOT.gap), y: BAR.y + 8, w: SLOT.w, h: SLOT.h };
}

export function slotAt(px, py) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

export function itemName(id) {
  return ITEMS[id] ? ITEMS[id].name : id;
}
