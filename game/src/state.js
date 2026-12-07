// state.js — the single game state object and the item catalogue.
// Nothing here draws or listens; it only holds what is true about the game.

export const ITEMS = {
  oilcan: { id: 'oilcan', name: 'Oil Can', blurb: 'A dented can, still half full of lamp oil.' },
  key: { id: 'key', name: 'Brass Key', blurb: 'Heavy brass, warm from Tom\u2019s pocket.' },
  lens: { id: 'lens', name: 'Fresnel Lens', blurb: 'A ringed glass lens, wrapped in oilcloth.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'A box of long storm matches, dry as bone.' },
};

export function freshState() {
  return {
    started: false,
    scene: 'cliff',
    wren: { x: 200, y: 640, targetX: null, dir: 1, bob: 0 },
    inventory: [],
    selected: null,
    flags: {
      talkedToTom: false,
      hasKey: false,
      oilTaken: false,
      lensTaken: false,
      matchesTaken: false,
      doorUnlocked: false,
      lampOiled: false,
      lampLens: false,
      lampLit: false,
      noteRead: false,
      enteredLampRoom: false,
    },
    dialogue: [],
    pendingAction: null,
    hover: null,
    hoverSlot: -1,
    won: false,
    winShownAt: 0,
    startTime: 0,
    clicks: 0,
    shot: null,
  };
}

export const state = freshState();

export function resetState() {
  const fresh = freshState();
  for (const k of Object.keys(fresh)) state[k] = fresh[k];
}
