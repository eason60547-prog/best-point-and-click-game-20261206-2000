// dialogue.js — the dialogue queue. Lines are shown one at a time in the
// dialogue box; a click anywhere advances to the next line.

import { state } from './state.js';

export function say(speaker, text) {
  state.dialogue.push({ speaker, text });
}

export function sayLines(lines) {
  for (const [speaker, text] of lines) say(speaker, text);
}

export function currentLine() {
  return state.dialogue.length > 0 ? state.dialogue[0] : null;
}

export function hasDialogue() {
  return state.dialogue.length > 0;
}

export function advanceDialogue() {
  if (state.dialogue.length > 0) state.dialogue.shift();
}

export function clearDialogue() {
  state.dialogue.length = 0;
}
