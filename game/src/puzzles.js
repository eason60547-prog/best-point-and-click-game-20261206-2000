// puzzles.js — what happens when Wren uses something. Every click answers
// with a line: a right combination moves the story, a wrong one explains why.
// Old Tom remembers what Wren has done, so his lines change with the flags.

import { state, ITEMS } from './state.js';
import { say, sayLines, clearDialogue } from './dialogue.js';
import { addItem, hasItem } from './inventory.js';
import { blip, chime, fanfare } from './audio.js';

export function goToScene(name) {
  state.scene = name;
  state.wren.x = name === 'cliff' ? 1120 : 200;
  state.wren.targetX = null;
  state.pendingAction = null;
  state.selected = null;
  clearDialogue();
}

function tomDialogue() {
  const f = state.flags;
  if (f.lampLit) {
    sayLines([
      ['Old Tom', 'There she is! The light\u2019s back, girl. Look at her sweep \u2014 like she never left.'],
      ['Old Tom', 'Mara\u2019d be proud. So am I, truth be told.'],
    ]);
    return;
  }
  if (!f.talkedToTom) {
    f.talkedToTom = true;
    sayLines([
      ['Old Tom', 'Well now. A keeper, come at last? You\u2019re three days late, girl.'],
      ['Wren', 'The boat only just made it through the storm. Where is Mara?'],
      ['Old Tom', 'Gone up the rock Tuesday and never came back down. Take this \u2014 her spare key. The door\u2019s been locked since.'],
      ['Old Tom', 'The lamp\u2019ll want oil before it\u2019ll want a match. Mara kept a can by the crates. Mind the wind on the stairs.'],
    ]);
    if (!f.hasKey) {
      f.hasKey = true;
      addItem('key');
    }
    chime();
    return;
  }
  if (f.doorUnlocked && !f.lampLit) {
    sayLines([
      ['Old Tom', 'You\u2019re in, then. Oil first, then the lens, then a match \u2014 that\u2019s how Mara taught it.'],
      ['Old Tom', 'The lens was in the supply crate by the door. The matches live in the lamp-room drawer.'],
    ]);
    return;
  }
  sayLines([
    ['Old Tom', 'The door\u2019s locked, and I\u2019m too old for the climb. That key of Mara\u2019s will open it.'],
    ['Old Tom', 'Three nights dark, and the boats still out there. Hurry, girl.'],
  ]);
}

function describeLamp() {
  const f = state.flags;
  if (f.lampLit) {
    say('Wren', 'The great lamp turns slow and sure, throwing its beam out over the black water. It\u2019s done. It\u2019s really done.');
    return;
  }
  if (!f.lampOiled && !f.lampLens) {
    say('Wren', 'The great lamp stands dark in its brass cage. Its tank is dry, and the lens ring gapes empty.');
    return;
  }
  if (!f.lampOiled) {
    say('Wren', 'The lens is seated, but the tank is dry as a bone. No oil, no flame.');
    return;
  }
  if (!f.lampLens) {
    say('Wren', 'The tank is full, but the lens ring is empty. A flame here would shine nowhere.');
    return;
  }
  say('Wren', 'The lamp is oiled, the lens is seated. One spark and the night ends.');
}

function lightTheLamp() {
  const f = state.flags;
  f.lampLit = true;
  state.won = true;
  state.winShownAt = Date.now();
  fanfare();
  sayLines([
    ['Wren', 'The wick catches \u2014 and the whole room fills with gold.'],
    ['Wren', 'The beam swings out over the storm, and somewhere below, Old Tom is cheering.'],
  ]);
}

// The wrong-combination lines: every item has a sensible answer on every
// hotspot it does not belong to, so a click is never met with silence.
const WRONG_USE = {
  key: {
    lamp: 'The lamp doesn\u2019t take keys. It takes oil, glass, and a spark.',
    tom: 'Tom just laughs. \u201cKeep it, girl. It\u2019s yours now.\u201d',
    crate: 'The crate isn\u2019t locked. It just needs lifting.',
    drawer: 'The drawer slides open on its own. No key needed.',
    note: 'The note isn\u2019t locked. It\u2019s just paper.',
    sign: 'The sign doesn\u2019t need unlocking.',
    window: 'The window is shut, not locked. And it\u2019s too small to climb through.',
  },
  oilcan: {
    door: 'Oil won\u2019t open a lock. The keyhole wants brass, not grease.',
    tom: 'Tom waves it away. \u201cSave it for the lamp, girl. I\u2019ve had my tea.\u201d',
    crate: 'The crate doesn\u2019t need oiling.',
    drawer: 'Pouring oil into a drawer full of matches would be a very short story.',
    note: 'The note is paper. Oil would only ruin it.',
    sign: 'The sign creaks, but it doesn\u2019t need oil.',
    lamp: null,
  },
  lens: {
    door: 'The lens belongs in the lamp, not the door.',
    tom: 'Tom squints through it and whistles. \u201cPretty. Now put it where it belongs.\u201d',
    crate: 'The lens came out of the crate. It doesn\u2019t go back in.',
    drawer: 'The drawer is for matches, not glass.',
    note: 'Holding the lens over the note only makes the words bigger.',
    sign: 'The sign is already readable.',
    lamp: null,
  },
  matches: {
    door: 'You\u2019d only scorch the paint. The door wants its key.',
    tom: 'Tom pats his pipe. \u201cNot near me, girl. I\u2019m mostly beard.\u201d',
    crate: 'Lighting the crate on fire would be one way to open it. A bad way.',
    drawer: 'The matches already live in the drawer.',
    note: 'Don\u2019t burn Mara\u2019s note. It\u2019s the only letter she left.',
    sign: 'The sign is not flammable enough to be useful.',
    lamp: null,
  },
};

export function useItemOn(itemId, hotspotId) {
  const f = state.flags;
  if (hotspotId === 'lamp') {
    if (itemId === 'oilcan') {
      if (f.lampOiled) { say('Wren', 'The tank is already full. Any more would spill.'); return; }
      f.lampOiled = true;
      blip(520, 0.12);
      say('Wren', 'You tip the can. Oil glugs into the tank, dark and sweet-smelling.');
      return;
    }
    if (itemId === 'lens') {
      if (f.lampLens) { say('Wren', 'The lens is already seated in its ring.'); return; }
      f.lampLens = true;
      chime();
      say('Wren', 'The lens seats into its brass ring with a soft click. The room seems brighter already.');
      return;
    }
    if (itemId === 'matches') {
      if (!f.lampOiled) { say('Wren', 'Not yet \u2014 the tank is dry. A match here would flare and die. Oil first.'); return; }
      if (!f.lampLens) { say('Wren', 'The flame would have nowhere to shine. The lens is missing from its ring.'); return; }
      lightTheLamp();
      return;
    }
  }
  if (hotspotId === 'door' && itemId === 'key') {
    if (f.doorUnlocked) { say('Wren', 'The door is already unlocked. It just needs a push.'); return; }
    f.doorUnlocked = true;
    chime();
    say('Wren', 'The brass key turns with a deep, satisfying clunk. The lighthouse door is open.');
    return;
  }
  const line = (WRONG_USE[itemId] || {})[hotspotId];
  say('Wren', line || 'That doesn\u2019t work here.');
}

export function handleHotspot(id) {
  const f = state.flags;
  const item = state.selected;
  if (item) {
    state.selected = null;
    useItemOn(item, id);
    return;
  }
  switch (id) {
    case 'tom':
      tomDialogue();
      break;
    case 'oilcan':
      f.oilTaken = true;
      addItem('oilcan');
      chime();
      say('Wren', 'An oil can, dented but heavy. Still half full \u2014 Mara always kept it topped up.');
      break;
    case 'sign':
      say('Wren', '\u201cGULL ROCK LIGHT \u2014 est. 1891. KEEPERS: M. OKONKWO. Trespassers will be shown the stairs.\u201d');
      break;
    case 'path':
      goToScene('door');
      say('Wren', 'The lighthouse rises out of the spray, its door shut tight against the storm.');
      break;
    case 'door':
      if (f.doorUnlocked) {
        goToScene('lamp');
        if (!f.enteredLampRoom) {
          f.enteredLampRoom = true;
          say('Wren', 'The lamp room smells of oil and old storms. The great lamp stands dark in its brass cage.');
        }
      } else {
        say('Wren', 'Locked tight. The keyhole is brass, worn smooth by a hundred years of keepers.');
      }
      break;
    case 'crate':
      f.lensTaken = true;
      addItem('lens');
      chime();
      say('Wren', 'Inside the crate, wrapped in oilcloth: a Fresnel lens, heavy as a promise. Mara must have been fitting it when the storm hit.');
      break;
    case 'window':
      say('Wren', 'Through the salt-caked glass: the lamp room, dark. Something glints on the workbench \u2014 glass, maybe.');
      break;
    case 'back':
      goToScene('cliff');
      break;
    case 'lamp':
      describeLamp();
      break;
    case 'drawer':
      f.matchesTaken = true;
      addItem('matches');
      chime();
      say('Wren', 'Matches. Long storm matches, dry as bone. Mara always kept two boxes.');
      break;
    case 'note':
      f.noteRead = true;
      sayLines([
        ['Mara\u2019s note', '\u201cIf you\u2019re reading this, the storm got me or the stairs did. Oil first, then the lens, then a match.\u201d'],
        ['Mara\u2019s note', '\u201cThe light never goes out while someone remembers it. \u2014 M.\u201d'],
      ]);
      break;
    case 'stairs':
      goToScene('door');
      break;
    default:
      say('Wren', 'Nothing here but wind and gulls.');
  }
}

export function itemBlurb(id) {
  return ITEMS[id] ? ITEMS[id].blurb : '';
}
