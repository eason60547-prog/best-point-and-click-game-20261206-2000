// scenes.js — what each scene is: its name, its walking floor, and its hotspots.
// A hotspot is a clickable thing in the world. Its action lives in puzzles.js.

export const SCENES = {
  cliff: {
    name: 'Cliff Path',
    floorY: 640,
    hotspots: [
      { id: 'tom', x: 880, y: 500, r: 62, label: 'Old Tom', verb: 'Talk' },
      { id: 'oilcan', x: 330, y: 648, r: 46, label: 'Oil Can', verb: 'Take', needs: (s) => !s.flags.oilTaken },
      { id: 'sign', x: 130, y: 470, r: 48, label: 'Weathered Sign', verb: 'Read' },
      { id: 'path', x: 1180, y: 620, r: 58, label: 'Path to the Lighthouse', verb: 'Walk' },
    ],
  },
  door: {
    name: 'Lighthouse Door',
    floorY: 660,
    hotspots: [
      { id: 'door', x: 640, y: 400, r: 90, label: 'Lighthouse Door', verb: 'Open' },
      { id: 'crate', x: 250, y: 630, r: 52, label: 'Supply Crate', verb: 'Open', needs: (s) => !s.flags.lensTaken },
      { id: 'window', x: 990, y: 300, r: 50, label: 'Round Window', verb: 'Peek' },
      { id: 'back', x: 90, y: 650, r: 48, label: 'Back to the Cliff', verb: 'Walk' },
    ],
  },
  lamp: {
    name: 'Lamp Room',
    floorY: 660,
    hotspots: [
      { id: 'lamp', x: 640, y: 330, r: 110, label: 'The Great Lamp', verb: 'Use' },
      { id: 'drawer', x: 205, y: 600, r: 52, label: 'Workbench Drawer', verb: 'Open', needs: (s) => !s.flags.matchesTaken },
      { id: 'note', x: 1085, y: 430, r: 44, label: 'Mara\u2019s Note', verb: 'Read' },
      { id: 'stairs', x: 90, y: 650, r: 48, label: 'Stairs Down', verb: 'Walk' },
    ],
  },
};

export function visibleHotspots(state) {
  return SCENES[state.scene].hotspots.filter((h) => !h.needs || h.needs(state));
}

export function hotspotById(state, id) {
  return SCENES[state.scene].hotspots.find((h) => h.id === id) || null;
}
