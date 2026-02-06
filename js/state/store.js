export const state = {
  step: 1,
  orderType: "both", // top_only | bottom_only | both

  uploaded: { top: [], bottom: [] },
  rows: { top: [], bottom: [] },

  selected: { top: new Set(), bottom: new Set() },
  recommended: { top: [], bottom: [] },

  styleSelected: new Set(),
  styleConfig: new Map(), // key -> { models: [], poses: [], bg: string }

  reviewSelected: new Set(),

  drag: { side: null, fromIndex: null }
};

let uidSeq = 1;
const listeners = new Set();

export function nextUid() {
  return `U${uidSeq++}`;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function notify() {
  listeners.forEach((fn) => fn());
}
